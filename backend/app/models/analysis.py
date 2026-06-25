from sqlalchemy import Column, String, DateTime, ForeignKey, JSON
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.core.database import Base
import uuid

def generate_uuid():
    return str(uuid.uuid4())

class Analysis(Base):
    __tablename__ = "analyses"

    id = Column(String, primary_key=True, default=generate_uuid, index=True)
    user_id = Column(String, ForeignKey("users.id"), nullable=False)
    app_id = Column(String, index=True, nullable=False)
    app_name = Column(String, nullable=False)
    app_url = Column(String, nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    stats = Column(JSON, nullable=True)
    status = Column(String, default="completed") # pending, scraping, analyzing, completed, failed

    reviews = relationship("Review", back_populates="analysis", cascade="all, delete-orphan")
