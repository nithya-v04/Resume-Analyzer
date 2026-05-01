"""
Analyze Route
POST /api/v1/analyze — main analysis endpoint
"""

import logging
from fastapi import APIRouter, UploadFile, File, Form, HTTPException
from typing import Optional

from models.schemas import AnalysisResult
from utils.pipeline import run_analysis_pipeline

logger = logging.getLogger(__name__)
router = APIRouter()

MAX_FILE_SIZE = 5 * 1024 * 1024  # 5 MB


@router.post("/analyze", response_model=AnalysisResult, summary="Analyze Resume vs Job Description")
async def analyze_resume(
    resume: UploadFile = File(..., description="Resume file (PDF or DOCX)"),
    job_description: str = Form(..., min_length=50, description="Job description text"),
    candidate_name: Optional[str] = Form(None, description="Candidate name (optional)"),
):
    """
    Full resume analysis pipeline:
    - Parse PDF/DOCX resume
    - Extract skills and keywords
    - Compute TF-IDF + semantic similarity vs job description
    - Calculate weighted ATS score
    - Generate AI-powered feedback
    """
    # ── Validate file ──────────────────────────────────────────────────────────
    if resume.content_type not in (
        "application/pdf",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "application/msword",
    ) and not (
        resume.filename.lower().endswith(".pdf") or
        resume.filename.lower().endswith(".docx") or
        resume.filename.lower().endswith(".doc")
    ):
        raise HTTPException(
            status_code=400,
            detail="Invalid file type. Please upload a PDF or DOCX file."
        )

    file_bytes = await resume.read()

    if len(file_bytes) > MAX_FILE_SIZE:
        raise HTTPException(
            status_code=413,
            detail=f"File too large. Maximum size is {MAX_FILE_SIZE // 1024 // 1024} MB."
        )

    if len(file_bytes) < 100:
        raise HTTPException(status_code=400, detail="File appears to be empty or corrupted.")

    # ── Run pipeline ───────────────────────────────────────────────────────────
    try:
        result = await run_analysis_pipeline(
            file_bytes=file_bytes,
            filename=resume.filename,
            job_description=job_description,
            candidate_name=candidate_name,
        )
        return result

    except ValueError as e:
        raise HTTPException(status_code=422, detail=str(e))
    except RuntimeError as e:
        raise HTTPException(status_code=500, detail=str(e))
    except Exception as e:
        logger.exception(f"Unexpected error during analysis: {e}")
        raise HTTPException(
            status_code=500,
            detail="An unexpected error occurred during analysis. Please try again."
        )
