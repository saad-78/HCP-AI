# AI-First CRM - HCP Interaction Module
**Round 1 Technical Assignment**

## Architecture
This project implements an AI-First CRM where a field representative can log interactions via a Structured Form or a Conversational Agent. 
- **Backend:** FastAPI, LangGraph, Llama-3.3-70b (via Groq), SQLite/Postgres.
- **Frontend:** React, Redux Toolkit, Tailwind CSS.

## Prerequisites
- Python 3.10+
- Node.js 18+
- Groq API Key

## Setup Instructions

### 1. Backend
cd crm-backend
python -m venv venv
source venv/bin/activate # or venv\Scripts\activate on Windows
pip install -r requirements.txt

Create .env file with GROQ_API_KEY="your_key_here"
python -m app.seed # Seeds the DB with Dr. Ares
uvicorn app.main:app --reload


### 2. Frontend
cd crm-frontend
npm install
npm start



## Features (Task 1)
1. **Dual Interface:** Real-time sync between Manual Form and AI Chat.
2. **Compliance Guardrails:** Auto-detection of non-compliant terms (e.g., "guarantee").
3. **Context Awareness:** Agent recalls previous HCP interactions before logging.
4. **Tool Use:** 5 LangGraph tools implemented (Log, Edit, History, Compliance, Schedule).

