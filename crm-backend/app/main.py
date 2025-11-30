from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
from langchain_core.messages import HumanMessage, AIMessage

# Import the compiled agent
from .agent import crm_agent

app = FastAPI(title="AI-First CRM Backend")

# Enable CORS for the React Frontend (Phase 3)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify your frontend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Request Schema
class ChatRequest(BaseModel):
    message: str
    history: Optional[List[dict]] = [] 
    # History format: [{"role": "user", "content": "..."}, {"role": "assistant", "content": "..."}]

class ChatResponse(BaseModel):
    response: str
    tool_used: bool

@app.get("/")
def read_root():
    return {"status": "Ares CRM System Operational"}

@app.post("/chat", response_model=ChatResponse)
async def chat_endpoint(request: ChatRequest):
    try:
        # 1. Convert frontend history format to LangChain messages
        # (Simplified for MVP: We mostly rely on the graph state, but for REST API statelessness, 
        # we usually re-hydrate state or keep a session_id. 
        # For this task, we will pass the current message + raw history logic if needed, 
        # but let's keep it simple: The Agent treats every request as a fresh turn with context)
        
        inputs = {"messages": [HumanMessage(content=request.message)]}
        
        # 2. Run the Agent
        # stream_mode="values" gives us the final state
        output = crm_agent.invoke(inputs)
        
        # 3. Extract the final response from the Agent
        last_message = output["messages"][-1]
        response_text = last_message.content
        
        # Check if tools were used in the chain (by looking at previous messages)
        # This helps the frontend show a "Processing..." or "Data Updated" badge
        tool_used = any(msg.type == 'tool' for msg in output["messages"])

        return ChatResponse(response=response_text, tool_used=tool_used)

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# To run: uvicorn app.main:app --reload
