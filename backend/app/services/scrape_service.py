from google_play_scraper import Sort, reviews, app as play_app
from typing import Dict, List, Any
import logging

logger = logging.getLogger(__name__)

def extract_app_id(url: str) -> str:
    """
    Extracts the app id (package name) from a Google Play Store URL.
    Example: https://play.google.com/store/apps/details?id=com.silayan.app -> com.silayan.app
    """
    if "id=" in url:
        return url.split("id=")[1].split("&")[0]
    return url # Assume it's already the app_id if no 'id=' is found

def scrape_play_store_reviews(app_url: str, lang: str = 'id', country: str = 'id', count: int = 1000) -> Dict[str, Any]:
    app_id = extract_app_id(app_url)
    logger.info(f"Scraping reviews for app_id: {app_id}")
    
    try:
        app_info = play_app(
            app_id,
            lang=lang,
            country=country
        )
    except Exception as e:
        logger.error(f"Error fetching app info: {e}")
        raise ValueError(f"Could not fetch app info for {app_id}. Ensure the URL is correct.")

    app_name = app_info.get('title', app_id)

    try:
        result, continuation_token = reviews(
            app_id,
            lang=lang,
            country=country,
            sort=Sort.NEWEST,
            count=count
        )
        
        # Fallback for google-play-scraper bug where large count returns empty on small apps
        if not result and count > 50:
            for fallback_count in [500, 200, 100, 50, 20]:
                if fallback_count >= count: continue
                fallback_result, _ = reviews(
                    app_id,
                    lang=lang,
                    country=country,
                    sort=Sort.NEWEST,
                    count=fallback_count
                )
                if fallback_result:
                    result = fallback_result
                    break

    except Exception as e:
        logger.error(f"Error fetching reviews: {e}")
        result = []

    extracted_reviews = []
    for r in result:
        extracted_reviews.append({
            "username": r.get('userName'),
            "review_text": r.get('content', ''),
            "rating": r.get('score', 0),
            "review_date": r.get('at'),
            "likes": r.get('thumbsUpCount', 0)
        })

    return {
        "app_id": app_id,
        "app_name": app_name,
        "app_url": app_url,
        "reviews": extracted_reviews
    }
