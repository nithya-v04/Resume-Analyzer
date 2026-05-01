"""
History Route
GET /api/v1/history — list past analyses
GET /api/v1/history/{id} — get specific analysis
"""

from fastapi import APIRouter, HTTPException
from typing import List

from services.history_service import list_analyses, get_analysis

router = APIRouter()


@router.get("/history", summary="List analysis history")
async def get_history(limit: int = 20):
    """Return a list of recent resume analyses (summary view)."""
    analyses = await list_analyses(limit=limit)
    return {"analyses": analyses, "total": len(analyses)}


@router.get("/history/{analysis_id}", summary="Get specific analysis")
async def get_analysis_by_id(analysis_id: str):
    """Return the full analysis result for a given ID."""
    analysis = await get_analysis(analysis_id)
    if not analysis:
        raise HTTPException(status_code=404, detail=f"Analysis '{analysis_id}' not found.")
    return analysis
