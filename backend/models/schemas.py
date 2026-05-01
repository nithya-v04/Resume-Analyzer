"""
Pydantic models for request/response schemas.
"""

from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
from datetime import datetime
import uuid


class AnalyzeRequest(BaseModel):
    """Request body when job description is sent as text (resume via multipart)."""
    job_description: str = Field(..., min_length=50, description="The target job description text")
    candidate_name: Optional[str] = Field(None, description="Optional candidate name for history")


class SkillMatch(BaseModel):
    skill: str
    matched: bool
    relevance_score: float  # 0-1


class SectionScore(BaseModel):
    section: str
    score: float        # 0-100
    weight: float       # contribution weight
    weighted_score: float


class FeedbackItem(BaseModel):
    category: str       # e.g. "Skills", "Experience", "Format"
    priority: str       # "high" | "medium" | "low"
    suggestion: str
    impact: str         # short impact description


class AnalysisResult(BaseModel):
    """Full analysis result returned to frontend."""
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    timestamp: datetime = Field(default_factory=datetime.utcnow)
    candidate_name: Optional[str] = None

    # Parsed resume data
    extracted_text: str
    detected_sections: Dict[str, str]   # section_name -> content
    extracted_skills: List[str]

    # Job description data
    jd_skills: List[str]
    jd_keywords: List[str]

    # Matching results
    overall_score: float                # 0-100
    tfidf_similarity: float             # 0-1
    semantic_similarity: float          # 0-1
    skill_match_score: float            # 0-100
    keyword_coverage: float             # 0-100

    # Skill breakdown
    matched_skills: List[str]
    missing_skills: List[str]
    bonus_skills: List[str]             # skills in resume not in JD (good extras)

    # Section-level scores
    section_scores: List[SectionScore]

    # AI feedback
    feedback: List[FeedbackItem]
    executive_summary: str              # 2-3 sentence summary

    # ATS analysis
    ats_score: float                    # 0-100
    ats_issues: List[str]


class HistoryItem(BaseModel):
    id: str
    timestamp: datetime
    candidate_name: Optional[str]
    overall_score: float
    ats_score: float
    matched_skills_count: int
    missing_skills_count: int
