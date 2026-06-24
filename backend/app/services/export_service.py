import pandas as pd
from openpyxl import Workbook
from openpyxl.utils.dataframe import dataframe_to_rows
from reportlab.lib.pagesizes import letter
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle
from reportlab.lib.styles import getSampleStyleSheet
from reportlab.lib import colors
import io
from typing import Dict, Any, List

def export_to_excel(analysis_data: Dict[str, Any], reviews: List[Dict[str, Any]]) -> io.BytesIO:
    wb = Workbook()
    
    # Sheet 1: Summary
    ws1 = wb.active
    ws1.title = "Summary"
    ws1.append(["App Name", analysis_data.get("app_name")])
    ws1.append(["App URL", analysis_data.get("app_url")])
    ws1.append(["Total Reviews Analyzed", len(reviews)])
    ws1.append(["AI Insight", analysis_data.get("ai_insight", "")])
    
    # Sheet 2: Sentiment Analysis
    ws2 = wb.create_sheet(title="Sentiment Analysis")
    df_reviews = pd.DataFrame(reviews)
    if not df_reviews.empty:
        sentiment_counts = df_reviews['sentiment'].value_counts().reset_index()
        sentiment_counts.columns = ['Sentiment', 'Count']
        for r in dataframe_to_rows(sentiment_counts, index=False, header=True):
            ws2.append(r)
            
    # Sheet 3: Rating Distribution
    ws3 = wb.create_sheet(title="Rating Distribution")
    if not df_reviews.empty:
        rating_counts = df_reviews['rating'].value_counts().sort_index().reset_index()
        rating_counts.columns = ['Rating', 'Count']
        for r in dataframe_to_rows(rating_counts, index=False, header=True):
            ws3.append(r)
            
    # Sheet 4: Raw Reviews
    ws4 = wb.create_sheet(title="Raw Reviews")
    if not df_reviews.empty:
        # Keep relevant columns
        cols = ['username', 'rating', 'sentiment', 'review_text', 'review_date', 'likes']
        existing_cols = [c for c in cols if c in df_reviews.columns]
        for r in dataframe_to_rows(df_reviews[existing_cols], index=False, header=True):
            ws4.append(r)

    excel_file = io.BytesIO()
    wb.save(excel_file)
    excel_file.seek(0)
    return excel_file


def export_to_pdf(analysis_data: Dict[str, Any], reviews: List[Dict[str, Any]]) -> io.BytesIO:
    pdf_file = io.BytesIO()
    doc = SimpleDocTemplate(pdf_file, pagesize=letter)
    styles = getSampleStyleSheet()
    story = []
    
    # Title
    story.append(Paragraph(f"ReviewScope AI Report: {analysis_data.get('app_name', 'App')}", styles['Title']))
    story.append(Spacer(1, 12))
    
    # Summary
    story.append(Paragraph("Executive Summary", styles['Heading2']))
    story.append(Paragraph(analysis_data.get("ai_insight", "No insight generated."), styles['Normal']))
    story.append(Spacer(1, 12))
    
    # Data Table
    df_reviews = pd.DataFrame(reviews)
    if not df_reviews.empty:
        story.append(Paragraph("Sentiment Breakdown", styles['Heading2']))
        sentiment_counts = df_reviews['sentiment'].value_counts().to_dict()
        data = [["Sentiment", "Count"]]
        for k, v in sentiment_counts.items():
            data.append([k, str(v)])
            
        t = Table(data)
        t.setStyle(TableStyle([
            ('BACKGROUND', (0,0), (1,0), colors.grey),
            ('TEXTCOLOR', (0,0), (1,0), colors.whitesmoke),
            ('ALIGN', (0,0), (-1,-1), 'CENTER'),
            ('FONTNAME', (0,0), (-1,0), 'Helvetica-Bold'),
            ('BOTTOMPADDING', (0,0), (-1,0), 12),
            ('BACKGROUND', (0,1), (-1,-1), colors.beige),
            ('GRID', (0,0), (-1,-1), 1, colors.black)
        ]))
        story.append(t)
        
    doc.build(story)
    pdf_file.seek(0)
    return pdf_file
