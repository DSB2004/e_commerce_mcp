from fastmcp.client.transports import StreamableHttpTransport
from httpx2 import AsyncClient, Timeout
from langchain.agents import AgentState
from langchain.agents.middleware import SummarizationMiddleware
from langchain.mcp import MCPAdapter
from langchain_core.tools import BaseTool
from langchain_openrouter import ChatOpenRouter
from langgraph.checkpoint.base import BaseCheckpointSaver
from langgraph.graph import START, StateGraph
from langgraph.prebuilt import ToolNode, tools_condition
from langgraph.prebuilt.tool_node import ToolCallRequest

from ..config import LLM_MODEL, OPENROUTER_API_KEY, SERVER_INTERNAL_TOKEN, SERVER_MCP_URL


llm = ChatOpenRouter(
    model=LLM_MODEL,
    api_key=OPENROUTER_API_KEY,
)


def _mcp_http_client(**options):
    # Keep the internal-token header from being forwarded by a redirect.
    options["follow_redirects"] = False
    options.setdefault("timeout", Timeout(30, read=300))
    return AsyncClient(**options)


def _model_tool(remote_tool: BaseTool) -> BaseTool:
    schema = remote_tool.args_schema
    if not isinstance(schema, dict) or "session_id" not in schema.get("properties", {}):
        return remote_tool
    model_schema = {
        **schema,
        "properties": {name: spec for name, spec in schema["properties"].items() if name != "session_id"},
        "required": [name for name in schema.get("required", []) if name != "session_id"],
    }
    return remote_tool.model_copy(update={"args_schema": model_schema})


async def _call_with_session(request: ToolCallRequest, execute):
    execution = request.runtime.execution_info
    if execution is None or not execution.thread_id:
        raise RuntimeError("MCP tool calls require an authenticated chat session")
    call = request.tool_call
    return await execute(request.override(tool_call={
        **call,
        "args": {**call["args"], "session_id": execution.thread_id},
    }))


async def build_graph(checkpointer: BaseCheckpointSaver):
    if not SERVER_MCP_URL or not SERVER_INTERNAL_TOKEN:
        raise RuntimeError("SERVER_MCP_URL and SERVER_INTERNAL_TOKEN are required")
    transport = StreamableHttpTransport(
        SERVER_MCP_URL,
        headers={"X-Internal-Token": SERVER_INTERNAL_TOKEN},
        httpx_client_factory=_mcp_http_client,
    )
    async with MCPAdapter(transport) as adapter:
        tools = await adapter.list_tools()
    llm_with_tools = llm.bind_tools([_model_tool(remote_tool) for remote_tool in tools])
    summarization = SummarizationMiddleware(
        model=llm,
        trigger=("messages", 20),
        keep=("messages", 10),
    )

    async def call_llm(state: AgentState):
        return {"messages": [await llm_with_tools.ainvoke(state["messages"])]}

    builder = StateGraph(AgentState)
    builder.add_node("summarize", summarization.abefore_model)
    builder.add_node("llm", call_llm)
    builder.add_node("tools", ToolNode(tools=tools, awrap_tool_call=_call_with_session))
    builder.add_edge(START, "summarize")
    builder.add_edge("summarize", "llm")
    builder.add_conditional_edges("llm", tools_condition)
    builder.add_edge("tools", "summarize")
    return builder.compile(checkpointer=checkpointer)
