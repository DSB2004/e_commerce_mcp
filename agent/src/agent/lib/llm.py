# graph-based approach to building AI agents 
from langgraph.graph import StateGraph,START,END,message
from typing import TypedDict, Annotated
from langchain.mcp import MCPAdapter
from langgraph.prebuilt import ToolNode, tools_condition
# LLM declaration
from langchain_openrouter import ChatOpenRouter
from langgraph.checkpoint.memory import InMemorySaver
from dotenv import load_dotenv
load_dotenv()

import os
mcp_url=os.getenv("MCP_URL")


llm = ChatOpenRouter(
    model=os.getenv("LLM_MODEL"),
)

class State(TypedDict):
    messages:Annotated[list[str],message.add_messages]




async def build_graph(checkpointer:InMemorySaver):
    async with MCPAdapter(mcp_url) as adapter:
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

