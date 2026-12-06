# graph-based approach to building AI agents 
from langgraph.graph import StateGraph,START,END,message
from typing import TypedDict, Annotated
from langchain.mcp import MCPAdapter
from langgraph.prebuilt import ToolNode, tools_condition
# LLM declaration
from langchain_openrouter import ChatOpenRouter
from langgraph.checkpoint.base import BaseCheckpointSaver
from ..config import LLM_MODEL, MCP_URL, OPENROUTER_API_KEY


llm = ChatOpenRouter(
    model=LLM_MODEL,
    api_key=OPENROUTER_API_KEY,
)

class State(TypedDict):
    messages:Annotated[list[str],message.add_messages]




async def build_graph(checkpointer:BaseCheckpointSaver):
    async with MCPAdapter(MCP_URL) as adapter:
        tools = await adapter.list_tools()
        tool_node=ToolNode(tools=tools)
        llm_with_tools = llm.bind_tools(tools)
        def call_llm(state:State):
                return  {"messages":[llm_with_tools.invoke(state['messages'])]}
        
        builder = StateGraph(State)
        builder.add_node('llm',call_llm)
        builder.add_node("tools",tool_node)
        builder.add_edge(START,'llm')
        builder.add_conditional_edges("llm",tools_condition)
        builder.add_edge("tools","llm")


    graph=builder.compile(checkpointer=checkpointer)

    return graph

