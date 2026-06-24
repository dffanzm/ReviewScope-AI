from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.api.deps import get_current_user
from app.models.user import User
from app.models.analysis import Analysis
from app.models.review import Review
from app.services.export_service import export_to_excel, export_to_pdf
from app.api.analysis import get_analysis_detail

router = APIRouter()

@router.get("/{analysis_id}/excel")
def download_excel(analysis_id: str, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    analysis = db.query(Analysis).filter(Analysis.id == analysis_id, Analysis.user_id == current_user.id).first()
    if not analysis:
        raise HTTPException(status_code=404, detail="Analysis not found")
        
    reviews = db.query(Review).filter(Review.analysis_id == analysis_id).all()
    reviews_data = []
    for r in reviews:
        reviews_data.append({
            "username": r.username,
            "rating": r.rating,
            "sentiment": r.sentiment,
            "review_text": r.review_text,
            "review_date": r.review_date.strftime("%Y-%m-%d %H:%M:%S") if r.review_date else None,
            "likes": r.likes
        })
        
    detail = get_analysis_detail(analysis_id, db, current_user)
    analysis_data = {
        "app_name": analysis.app_name,
        "app_url": analysis.app_url,
        "ai_insight": detail["insight"]
    }
    
    excel_file = export_to_excel(analysis_data, reviews_data)
    
    return StreamingResponse(
        excel_file,
        media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        headers={"Content-Disposition": f"attachment; filename=ReviewScope_{analysis.app_id}.xlsx"}
    )

@router.get("/{analysis_id}/pdf")
def download_pdf(analysis_id: str, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    analysis = db.query(Analysis).filter(Analysis.id == analysis_id, Analysis.user_id == current_user.id).first()
    if not analysis:
        raise HTTPException(status_code=404, detail="Analysis not found")
        
    reviews = db.query(Review).filter(Review.analysis_id == analysis_id).all()
    reviews_data = [{"sentiment": r.sentiment} for r in reviews]
    
    detail = get_analysis_detail(analysis_id, db, current_user)
    analysis_data = {
        "app_name": analysis.app_name,
        "app_url": analysis.app_url,
        "ai_insight": detail["insight"]
    }
    
    pdf_file = export_to_pdf(analysis_data, reviews_data)
    
    return StreamingResponse(
        pdf_file,
        media_type="application/pdf",
        headers={"Content-Disposition": f"attachment; filename=ReviewScope_{analysis.app_id}.pdf"}
    )
