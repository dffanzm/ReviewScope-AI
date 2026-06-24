from fastapi import APIRouter, Depends, HTTPException, BackgroundTasks
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Dict, Any
import json
from app.core.database import get_db
from app.api.deps import get_current_user
from app.models.user import User
from app.models.analysis import Analysis
from app.models.review import Review
from app.services.scrape_service import scrape_play_store_reviews
from app.services.nlp_service import analyze_reviews
from app.services.insight_service import generate_insight

router = APIRouter()

class ScrapeRequest(BaseModel):
    url: str
    count: int = 1000

@router.post("/")
def scrape_and_analyze(
    req: ScrapeRequest,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    try:
        # Scrape
        scraped_data = scrape_play_store_reviews(req.url, count=req.count)
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))
        
    reviews_data = scraped_data["reviews"]
    if not reviews_data:
        raise HTTPException(status_code=404, detail="No reviews found for this app.")

    # NLP Analysis
    analysis_results = analyze_reviews(reviews_data)
    analyzed_reviews = analysis_results["reviews"]
    
    # Save to DB
    db_analysis = Analysis(
        user_id=current_user.id,
        app_id=scraped_data["app_id"],
        app_name=scraped_data["app_name"],
        app_url=scraped_data["app_url"]
    )
    db.add(db_analysis)
    db.commit()
    db.refresh(db_analysis)
    
    # Bulk insert reviews
    db_reviews = []
    positive_count = 0
    for r in analyzed_reviews:
        if r['sentiment'] == 'Positive':
            positive_count += 1
            
        db_reviews.append(Review(
            analysis_id=db_analysis.id,
            username=r.get('username'),
            review_text=r.get('review_text'),
            rating=r.get('rating', 0),
            sentiment=r['sentiment'],
            review_date=r.get('review_date'),
            likes=r.get('likes', 0)
        ))
    db.bulk_save_objects(db_reviews)
    db.commit()
    
    # We can also store the aggregated insight or just return it
    positive_pct = (positive_count / len(analyzed_reviews)) * 100 if analyzed_reviews else 0
    stats = {
        "total_reviews": len(analyzed_reviews),
        "positive_pct": positive_pct,
        "top_complaints": analysis_results["top_complaints"],
        "top_appreciations": analysis_results["top_appreciations"]
    }
    
    # Save stats to DB to avoid re-running NLP on subsequent visits
    db_analysis.stats = stats
    db.commit()
    
    insight = generate_insight(stats)
    
    return {
        "message": "Scraping and analysis complete",
        "analysis_id": db_analysis.id,
        "app_name": db_analysis.app_name,
        "insight": insight,
        "stats": stats
    }
