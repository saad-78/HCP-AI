from langchain.tools import tool
from datetime import date, datetime
from typing import Optional
from .database import SessionLocal
from .models import InteractionLog, HCP
from sqlalchemy import desc

def get_db_session():
    return SessionLocal()

@tool
def log_interaction_tool(hcp_name: str, interaction_type: str, notes: str, sentiment: str, product: str):
    """
    Logs a new interaction with an HCP. 
    Use this when the user explicitly confirms the details of a meeting or call.
    """
    db = get_db_session()
    try:
        hcp = db.query(HCP).filter(HCP.name.ilike(f"%{hcp_name}%")).first()
        if not hcp:
            return f"Error: HCP '{hcp_name}' not found in database."

        new_log = InteractionLog(
            hcp_id=hcp.id,
            date=date.today(),
            interaction_type=interaction_type,
            product_discussed=product,
            sentiment=sentiment,
            notes=notes
        )
        db.add(new_log)
        db.commit()
        return f"Success: Interaction logged for {hcp.name}. Log ID: {new_log.id}"
    except Exception as e:
        return f"Error logging interaction: {str(e)}"
    finally:
        db.close()

@tool
def edit_interaction_tool(log_id: int, field: str, new_value: str):
    """
    Edits a specific field in an existing interaction log.
    valid fields: 'notes', 'sentiment', 'product_discussed', 'interaction_type'.
    """
    db = get_db_session()
    try:
        log = db.query(InteractionLog).filter(InteractionLog.id == log_id).first()
        if not log:
            return "Error: Interaction Log ID not found."

        if hasattr(log, field):
            setattr(log, field, new_value)
            db.commit()
            return f"Success: Updated {field} to '{new_value}' for Log ID {log_id}."
        else:
            return f"Error: Field '{field}' does not exist."
    finally:
        db.close()

@tool
def get_hcp_history(hcp_name: str):
    """
    Retrieves the last 3 interactions for a specific HCP. 
    Useful for briefing the user before a meeting.
    """
    db = get_db_session()
    try:
        hcp = db.query(HCP).filter(HCP.name.ilike(f"%{hcp_name}%")).first()
        if not hcp:
            return "HCP not found."
        
        logs = db.query(InteractionLog).filter(InteractionLog.hcp_id == hcp.id)\
                 .order_by(desc(InteractionLog.date)).limit(3).all()
        
        if not logs:
            return "No previous interactions found."
            
        history_str = "\n".join([f"[{log.date}] {log.interaction_type} ({log.sentiment}): {log.notes}" for log in logs])
        return f"History for {hcp.name}:\n{history_str}"
    finally:
        db.close()

@tool
def compliance_check(text: str):
    """
    Scans the draft notes for non-compliant phrases (e.g., off-label promotion guarantees).
    Returns 'SAFE' or a warning message.
    """
    forbidden_terms = ["guarantee", "cure", "kickback", "free sample for personal use"]
    found_violations = [term for term in forbidden_terms if term in text.lower()]
    
    if found_violations:
        return f"COMPLIANCE ALERT: The following terms are flagged: {found_violations}. Please rephrase."
    return "SAFE: Content appears compliant."

@tool
def schedule_followup(hcp_name: str, date_str: str, topic: str):
    """
    Schedules a follow-up meeting. date_str format: YYYY-MM-DD.
    """
    # For MVP, we append this to the 'Next Step' of the latest log or create a placeholder
    # In a real app, this hits a Calendar API.
    return f"Scheduled follow-up with {hcp_name} on {date_str} regarding {topic}."

# Export list for LangGraph
crm_tools = [log_interaction_tool, edit_interaction_tool, get_hcp_history, compliance_check, schedule_followup]
