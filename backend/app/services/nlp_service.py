from transformers import pipeline
from keybert import KeyBERT
import re
import logging
from typing import List, Dict, Any

logger = logging.getLogger(__name__)

# Initialize models (will be loaded on first run)
sentiment_analyzer = None
kw_model = None

# Indonesian Profanity List
PROFANITY_LIST = [
    "anjing", "bangsat", "goblok", "tolol", "kontol", "tai", "babi", "ngentot", "memek", "bajingan", "asu"
]

def load_models():
    global sentiment_analyzer, kw_model
    if sentiment_analyzer is None:
        logger.info("Loading Sentiment Model...")
        sentiment_analyzer = pipeline(
            "sentiment-analysis",
            model="mdhugol/indonesia-bert-sentiment-classification"
        )
    if kw_model is None:
        logger.info("Loading KeyBERT Model...")
        kw_model = KeyBERT('paraphrase-multilingual-MiniLM-L12-v2')

def detect_profanity(text: str) -> bool:
    if not text:
        return False
    text_lower = text.lower()
    for word in PROFANITY_LIST:
        if re.search(rf'\b{word}\b', text_lower):
            return True
    return False

def analyze_sentiment(text: str) -> str:
    """Returns 'Positive', 'Negative', or 'Neutral'."""
    if not text or len(text.strip()) < 2:
        return "Neutral"
    
    try:
        # truncate text if it's too long for BERT (max 512 tokens usually)
        truncated_text = text[:1500] 
        result = sentiment_analyzer(truncated_text)[0]
        label = result['label'].lower()
        if 'label_0' in label:
            return "Positive"
        elif 'label_2' in label:
            return "Negative"
        else:
            return "Neutral"
    except Exception as e:
        logger.error(f"Sentiment error: {e}")
        return "Neutral"

def extract_topics(docs: List[str], top_n: int = 10) -> List[Dict[str, Any]]:
    """Extracts common topics/keywords from a list of documents."""
    load_models()
    if not docs:
        return []
    
    logger.info(f"Extracting topics from {len(docs)} documents...")
    all_keywords = {}
    for i, doc in enumerate(docs):
        if len(doc.strip()) > 5:
            keywords = kw_model.extract_keywords(doc, keyphrase_ngram_range=(1, 2), stop_words=None, top_n=3)
            for kw, score in keywords:
                all_keywords[kw] = all_keywords.get(kw, 0) + 1
        
        if (i + 1) % 50 == 0:
            logger.info(f"Extracted topics: {i + 1}/{len(docs)}")

    # Sort by frequency
    sorted_keywords = sorted(all_keywords.items(), key=lambda item: item[1], reverse=True)
    return [{"topic": k, "count": v} for k, v in sorted_keywords[:top_n]]

def analyze_reviews(reviews: List[Dict[str, Any]]) -> Dict[str, Any]:
    load_models()
    
    analyzed_reviews = []
    profanity_count = 0
    negative_texts = []
    positive_texts = []
    
    logger.info(f"Starting NLP analysis for {len(reviews)} reviews...")
    for i, r in enumerate(reviews):
        text = r.get("review_text", "")
        # Sentiment
        sentiment = analyze_sentiment(text)
        r['sentiment'] = sentiment
        
        # Profanity
        has_profanity = detect_profanity(text)
        if has_profanity:
            profanity_count += 1
            
        if sentiment == "Negative":
            negative_texts.append(text)
        elif sentiment == "Positive":
            positive_texts.append(text)
            
        analyzed_reviews.append(r)
        
        if (i + 1) % 50 == 0:
            logger.info(f"Sentiment & Profanity progress: {i + 1}/{len(reviews)}")
        
    # Extract topics
    logger.info("Extracting top complaints...")
    top_complaints = extract_topics(negative_texts, top_n=10)
    logger.info("Extracting top appreciations...")
    top_appreciations = extract_topics(positive_texts, top_n=10)
    
    logger.info("NLP Analysis complete!")
    return {
        "reviews": analyzed_reviews,
        "profanity_count": profanity_count,
        "top_complaints": top_complaints,
        "top_appreciations": top_appreciations
    }
