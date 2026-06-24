from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import List, Optional
from app.core.database import get_db
from app.api.deps import get_current_user
from app.models.user import User
from app.models.analysis import Analysis
from app.models.review import Review
from app.services.nlp_service import detect_profanity, extract_topics
from app.services.insight_service import generate_insight

router = APIRouter()

@router.get("/")
def get_analysis_history(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    analyses = db.query(Analysis).filter(Analysis.user_id == current_user.id).order_by(Analysis.created_at.desc()).all()
    return analyses

@router.get("/{analysis_id}")
def get_analysis_detail(analysis_id: str, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    analysis = db.query(Analysis).filter(Analysis.id == analysis_id, Analysis.user_id == current_user.id).first()
    if not analysis:
        raise HTTPException(status_code=404, detail="Analysis not found")
        
    reviews = db.query(Review).filter(Review.analysis_id == analysis_id).all()
    
    total_reviews = len(reviews)
    if total_reviews == 0:
        return {"analysis": analysis, "stats": None}
        
    # Aggregate sentiment
    sentiment_counts = {"Positive": 0, "Neutral": 0, "Negative": 0}
    rating_counts = {1:0, 2:0, 3:0, 4:0, 5:0}
    profanity_count = 0
    total_rating = 0
    negative_texts = []
    positive_texts = []
    
    for r in reviews:
        sentiment_counts[r.sentiment] = sentiment_counts.get(r.sentiment, 0) + 1
        rating_counts[r.rating] = rating_counts.get(r.rating, 0) + 1
        total_rating += r.rating
        if detect_profanity(r.review_text):
            profanity_count += 1
            
        if r.sentiment == 'Negative':
            negative_texts.append(r.review_text)
        elif r.sentiment == 'Positive':
            positive_texts.append(r.review_text)
            
    avg_rating = total_rating / total_reviews
    positive_pct = (sentiment_counts["Positive"] / total_reviews) * 100
    
    if analysis.stats:
        top_complaints = analysis.stats.get("top_complaints", [])
        top_appreciations = analysis.stats.get("top_appreciations", [])
    else:
        top_complaints = extract_topics(negative_texts, top_n=10)
        top_appreciations = extract_topics(positive_texts, top_n=10)
    
    stats = {
        "total_reviews": total_reviews,
        "avg_rating": round(avg_rating, 2),
        "sentiment_counts": sentiment_counts,
        "rating_counts": rating_counts,
        "profanity_count": profanity_count,
        "top_complaints": top_complaints,
        "top_appreciations": top_appreciations,
        "positive_pct": positive_pct
    }
    
    insight = generate_insight(stats)
    
    return {
        "analysis": analysis,
        "stats": stats,
        "insight": insight
    }

@router.get("/{analysis_id}/reviews")
def get_raw_reviews(
    analysis_id: str,
    skip: int = 0,
    limit: int = 50,
    sentiment: Optional[str] = None,
    rating: Optional[int] = None,
    search: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    analysis = db.query(Analysis).filter(Analysis.id == analysis_id, Analysis.user_id == current_user.id).first()
    if not analysis:
        raise HTTPException(status_code=404, detail="Analysis not found")
        
    query = db.query(Review).filter(Review.analysis_id == analysis_id)
    if sentiment:
        query = query.filter(Review.sentiment == sentiment)
    if rating:
        query = query.filter(Review.rating == rating)
    if search:
        query = query.filter(Review.review_text.ilike(f"%{search}%"))
        
    total = query.count()
    reviews = query.order_by(Review.review_date.desc()).offset(skip).limit(limit).all()
    
    return {
        "total": total,
        "skip": skip,
        "limit": limit,
        "data": reviews
    }

@router.delete("/{analysis_id}")
def delete_analysis(analysis_id: str, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    analysis = db.query(Analysis).filter(Analysis.id == analysis_id, Analysis.user_id == current_user.id).first()
    if not analysis:
        raise HTTPException(status_code=404, detail="Analysis not found")
    
    db.delete(analysis)
    db.commit()
    return {"message": "Analysis deleted successfully"}
