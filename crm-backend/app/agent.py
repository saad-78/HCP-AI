import os
from typing import Annotated, Literal, TypedDict
from langchain_groq import ChatGroq
from langchain_core.messages import HumanMessage, SystemMessage, ToolMessage
from langgraph.graph import StateGraph, END, START
from langgraph.prebuilt import ToolNode
from langgraph.graph.message import add_messages
from dotenv import load_dotenv

# Import the tools we built in Phase 1
from .tools import crm_tools

load_dotenv()

# 1. Configuration
GROQ_API_KEY = os.getenv("GROQ_API_KEY")
if not GROQ_API_KEY:
    raise ValueError("GROQ_API_KEY is missing from .env")

llm = ChatGroq(
    temperature=0,
    model_name="llama-3.3-70b-versatile",
    groq_api_key=GROQ_API_KEY
)

# 2. Bind Tools
llm_with_tools = llm.bind_tools(crm_tools)

# 3. Define State
class AgentState(TypedDict):
    messages: Annotated[list, add_messages]

# 4. Define Nodes
def agent_node(state: AgentState):
    messages = state["messages"]
    system_prompt = SystemMessage(content="""
        You are an expert AI CRM Assistant for Life Sciences.
        
        RULES:
        1. SEARCH FIRST: When the user mentions a name like "Dr. Ares", ALWAYS use 'get_hcp_history' or 'log_interaction_tool' immediately. The tools have fuzzy search (e.g., "Ares" matches "Dr. Alexander Ares").
        2. DO NOT ASK for full names/titles if a fuzzy match is likely. Just try to use the tool.
        3. COMPLIANCE: Always run 'compliance_check' on notes before logging.
        4. If the tool returns "HCP not found", ONLY THEN ask for clarification.
        5. Be concise.
    """)

    # Ensure system prompt is considered (prepend if not present in history logic)
    # For this simpler architecture, we just prepend it to the invocation
    response = llm_with_tools.invoke([system_prompt] + messages)
    return {"messages": [response]}

tool_node = ToolNode(crm_tools)

# 5. Define Logic
def should_continue(state: AgentState) -> Literal["tools", "__end__"]:
    messages = state["messages"]
    last_message = messages[-1]
    if last_message.tool_calls:
        return "tools"
    return "__end__"

# 6. Build Graph
workflow = StateGraph(AgentState)

workflow.add_node("agent", agent_node)
workflow.add_node("tools", tool_node)

workflow.add_edge(START, "agent") # Explicit start edge
workflow.add_conditional_edges("agent", should_continue)
workflow.add_edge("tools", "agent")

crm_agent = workflow.compile()
