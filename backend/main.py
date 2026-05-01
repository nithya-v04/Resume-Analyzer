"""
AI Resume Analyzer - FastAPI Backend
Entry point for the application
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
import uvicorn

from routes.analyze import router as analyze_router
from routes.history import router as history_router


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Application lifespan - startup and shutdown events."""
    print("🚀 Resume Analyzer API starting up...")
    # Pre-load NLP models on startup to avoid cold-start latency
    from services.nlp_service import NLPService
    NLPService.preload()
    print("✅ NLP models loaded successfully")
    yield
    print("🛑 Resume Analyzer API shutting down...")


app = FastAPI(
    title="AI Resume Analyzer API",
    description="Production-ready resume analysis with NLP and LLM feedback",
    version="1.0.0",
    lifespan=lifespan,
)

# CORS — allow frontend dev server and production domain
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",   # Vite dev server
        "http://localhost:3000",
        "https://your-production-domain.com",  # Replace in production
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routers
app.include_router(analyze_router, prefix="/api/v1", tags=["Analysis"])
app.include_router(history_router, prefix="/api/v1", tags=["History"])


@app.get("/health", tags=["Health"])
async def health_check():
    return {"status": "healthy", "version": "1.0.0"}


if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
