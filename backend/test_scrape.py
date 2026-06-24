import asyncio
from app.services.scrape_service import scrape_play_store_reviews

if __name__ == "__main__":
    try:
        data = scrape_play_store_reviews("https://play.google.com/store/apps/details?id=com.mycloudindo.mbg&hl=en-US", lang='id', country='id')
        print(f"Reviews found: {len(data['reviews'])}")
    except Exception as e:
        print(f"Error: {e}")
