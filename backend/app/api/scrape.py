from fastapi import APIRouter, Depends, HTTPException, BackgroundTasks
from sqlalchemy.orm import Session
from pydantic import BaseModel
import logging

from app.core.database import get_db, SessionLocal
from app.api.deps import get_current_user
from app.models.user import User
from app.models.analysis import Analysis
from app.models.review import Review
from app.services.scrape_service import scrape_play_store_reviews, extract_app_id
from app.services.nlp_service import analyze_reviews

router = APIRouter()
logger = logging.getLogger(__name__)

class ScrapeRequest(BaseModel):
    url: str
    count: int = 5000

def background_scrape_and_analyze(analysis_id: str, url: str, count: int):
    db = SessionLocal()
    try:
        db_analysis = db.query(Analysis).filter(Analysis.id == analysis_id).first()
        if not db_analysis:
            return
            
        db_analysis.status = "scraping"
        db.commit()
        
        try:
            # Scrape
            scraped_data = scrape_play_store_reviews(url, count=count)
            reviews_data = scraped_data["reviews"]
            
            db_analysis.app_name = scraped_data["app_name"]
            db_analysis.status = "analyzing"
            db.commit()
            
            if not reviews_data:
                db_analysis.status = "completed"
                db_analysis.stats = {
                    "total_reviews": 0, "positive_pct": 0, 
                    "top_complaints": [], "top_appreciations": []
                }
                db.commit()
                return

            # NLP Analysis
            analysis_results = analyze_reviews(reviews_data)
            analyzed_reviews = analysis_results["reviews"]
            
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
            
            positive_pct = (positive_count / len(analyzed_reviews)) * 100 if analyzed_reviews else 0
            stats = {
                "total_reviews": len(analyzed_reviews),
                "positive_pct": positive_pct,
                "top_complaints": analysis_results["top_complaints"],
                "top_appreciations": analysis_results["top_appreciations"]
            }
            
            db_analysis.stats = stats
            db_analysis.status = "completed"
            db.commit()
            
        except Exception as e:
            logger.error(f"Error in background task for analysis {analysis_id}: {e}")
            db_analysis.status = "failed"
            db.commit()
            
    finally:
        db.close()

@router.post("/")
def scrape_and_analyze(
    req: ScrapeRequest,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    app_id = extract_app_id(req.url)
    
    # Save to DB first with pending status
    db_analysis = Analysis(
        user_id=current_user.id,
        app_id=app_id,
        app_name="Loading App Info...",
        app_url=req.url,
        status="pending"
    )
    db.add(db_analysis)
    db.commit()
    db.refresh(db_analysis)
    
    # Dispatch background task
    background_tasks.add_task(background_scrape_and_analyze, db_analysis.id, req.url, req.count)
    
    return {
        "message": "Scraping and analysis started in background",
        "analysis_id": db_analysis.id,
        "app_name": db_analysis.app_name,
        "status": db_analysis.status
    }
