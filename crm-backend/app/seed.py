from .database import engine, SessionLocal, Base
from .models import HCP, InteractionLog
from datetime import date

# Create Tables
Base.metadata.create_all(bind=engine)

def seed():
    db = SessionLocal()
    if db.query(HCP).first():
        print("Database already seeded.")
        return

    hcp1 = HCP(name="Dr. Alexander Ares", specialty="Cardiology", hospital="General City", segment="Target")
    db.add(hcp1)
    db.commit()

    log1 = InteractionLog(
        hcp_id=hcp1.id,
        date=date(2024, 1, 15),
        interaction_type="Visit",
        product_discussed="CardioFix",
        sentiment="Neutral",
        notes="Doctor was skeptical about side effects. Requested more data.",
        next_step_date=date(2024, 2, 1)
    )
    db.add(log1)
    db.commit()
    print("Seeding Complete: Dr. Ares created.")
    db.close()

if __name__ == "__main__":
    seed()
