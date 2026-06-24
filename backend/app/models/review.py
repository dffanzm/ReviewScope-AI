from sqlalchemy import Column, String, Integer, DateTime, ForeignKey, Text
from sqlalchemy.orm import relationship
from app.core.database import Base
import uuid

def generate_uuid():
    return str(uuid.uuid4())

class Review(Base):
    __tablename__ = "reviews"

    id = Column(String, primary_key=True, default=generate_uuid, index=True)
    analysis_id = Column(String, ForeignKey("analyses.id"), nullable=False)
    username = Column(String, nullable=True)
    review_text = Column(Text, nullable=True)
    rating = Column(Integer, nullable=False)
    sentiment = Column(String, nullable=False) # Positive, Neutral, Negative
    review_date = Column(DateTime(timezone=True), nullable=True)
    likes = Column(Integer, default=0)

    analysis = relationship("Analysis", back_populates="reviews")
