from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.database import engine, Base
from app.core.config import settings
from app.models import user, analysis, review # To ensure models are loaded
import logging
from collections import deque

# Global log buffer
log_buffer = deque(maxlen=200)

class MemoryLogHandler(logging.Handler):
    def emit(self, record):
        log_buffer.append(self.format(record))

logging.basicConfig(level=logging.INFO)
mem_handler = MemoryLogHandler()
mem_handler.setFormatter(logging.Formatter('%(asctime)s - %(name)s - %(levelname)s - %(message)s'))
logging.getLogger().addHandler(mem_handler)

# Create tables
Base.metadata.create_all(bind=engine)

app = FastAPI(title=settings.PROJECT_NAME)

@app.get("/api/logs")
def get_logs():
    return {"logs": list(log_buffer)}

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # In production, restrict this
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def root():
    return {"message": "Welcome to ReviewScope AI API"}

from app.api import auth, scrape, analysis, export

app.include_router(auth.router, prefix="/api/auth", tags=["auth"])
app.include_router(scrape.router, prefix="/api/scrape", tags=["scrape"])
app.include_router(analysis.router, prefix="/api/analysis", tags=["analysis"])
app.include_router(export.router, prefix="/api/export", tags=["export"])
