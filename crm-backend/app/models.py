from sqlalchemy import Column, Integer, String, Date, ForeignKey, Text
from sqlalchemy.orm import relationship
from .database import Base

class HCP(Base):
    __tablename__ = "hcp_profiles"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True)
    specialty = Column(String)
    hospital = Column(String)
    segment = Column(String)  

    logs = relationship("InteractionLog", back_populates="hcp")

class InteractionLog(Base):
    __tablename__ = "interaction_logs"

    id = Column(Integer, primary_key=True, index=True)
    hcp_id = Column(Integer, ForeignKey("hcp_profiles.id"))
    date = Column(Date)
    interaction_type = Column(String) 
    product_discussed = Column(String)
    sentiment = Column(String)  
    notes = Column(Text)
    next_step_date = Column(Date, nullable=True)

    hcp = relationship("HCP", back_populates="logs")
