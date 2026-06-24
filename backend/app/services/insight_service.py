from typing import Dict, Any

def generate_insight(stats: Dict[str, Any]) -> str:
    """
    Generates an automated summary string based on the analysis statistics.
    Expects stats dict with: total_reviews, positive_pct, top_complaints (list of dicts), top_appreciations (list of dicts).
    """
    total_reviews = stats.get("total_reviews", 0)
    positive_pct = stats.get("positive_pct", 0.0)
    
    top_appreciations = stats.get("top_appreciations", [])
    top_complaints = stats.get("top_complaints", [])
    
    appreciation_text = ""
    if top_appreciations:
        top_3_app = [item["topic"] for item in top_appreciations[:3]]
        appreciation_text = f"Pengguna paling sering mengapresiasi {', '.join(top_3_app)}."
    
    complaint_text = ""
    if top_complaints:
        top_3_comp = [item["topic"] for item in top_complaints[:3]]
        complaint_text = f"Keluhan terbesar berasal dari masalah {', '.join(top_3_comp)}."
        
    conclusion_text = "Secara keseluruhan aplikasi memperoleh persepsi publik yang baik."
    if positive_pct < 50:
        conclusion_text = "Secara keseluruhan aplikasi memerlukan banyak perbaikan karena sentimen negatif lebih dominan."
    elif positive_pct < 70:
        conclusion_text = "Secara keseluruhan aplikasi cukup baik, namun masih memerlukan peningkatan stabilitas dan perbaikan fitur."

    insight = f"Berdasarkan {total_reviews} ulasan yang dianalisis, aplikasi memiliki sentimen positif sebesar {positive_pct:.0f}%.\n\n"
    if appreciation_text:
        insight += appreciation_text + "\n\n"
    if complaint_text:
        insight += complaint_text + "\n\n"
        
    insight += conclusion_text
    
    return insight
