"""
Analysis Pipeline
Orchestrates all services into a single analysis run.
"""

import logging
from typing import Optional

from services.parsing_service import parse_resume
from services.nlp_service import NLPService
from services.matching_service import run_matching
from services.scoring_service import run_scoring, compute_section_completeness
from services.feedback_service import generate_feedback
from services.history_service import save_analysis
from models.schemas import AnalysisResult

logger = logging.getLogger(__name__)


async def run_analysis_pipeline(
    file_bytes: bytes,
    filename: str,
    job_description: str,
    candidate_name: Optional[str] = None,
) -> AnalysisResult:
    """
    Full analysis pipeline:
    1. Parse resume (text + sections)
    2. Extract skills/keywords from both resume and JD
    3. Compute matching scores
    4. Compute scoring breakdown
    5. Generate AI feedback
    6. Save to history
    7. Return AnalysisResult
    """

    logger.info(f"Starting analysis pipeline for: {filename}")

    # ── Step 1: Parse ──────────────────────────────────────────────────────────
    logger.info("Step 1: Parsing resume...")
    resume_text, sections = parse_resume(file_bytes, filename)

    # ── Step 2: NLP Extraction ─────────────────────────────────────────────────
    logger.info("Step 2: Extracting skills and keywords...")
    resume_skills = NLPService.extract_skills(resume_text)
    jd_skills = NLPService.extract_skills(job_description)
    jd_keywords = NLPService.extract_keywords(job_description, top_n=30)

    resume_text_clean = NLPService.preprocess_text(resume_text)
    jd_text_clean = NLPService.preprocess_text(job_description)

    # ── Step 3: Matching ───────────────────────────────────────────────────────
    logger.info("Step 3: Computing similarity scores...")
    match_result = run_matching(
        resume_text_clean,
        jd_text_clean,
        resume_skills,
        jd_skills,
        jd_keywords,
    )

    # ── Step 4: Scoring ────────────────────────────────────────────────────────
    logger.info("Step 4: Computing scores...")
    score_result = run_scoring(
        sections=sections,
        resume_text=resume_text,
        matched_skills=match_result["matched_skills"],
        missing_skills=match_result["missing_skills"],
        skill_match_score=match_result["skill_match_score"],
        semantic_similarity=match_result["semantic_similarity"],
        keyword_coverage=match_result["keyword_coverage"],
        tfidf_similarity=match_result["tfidf_similarity"],
    )

    # ── Step 5: AI Feedback ────────────────────────────────────────────────────
    logger.info("Step 5: Generating AI feedback...")
    feedback_items, executive_summary = await generate_feedback(
        resume_text=resume_text,
        jd_text=job_description,
        overall_score=score_result["overall_score"],
        matched_skills=match_result["matched_skills"],
        missing_skills=match_result["missing_skills"],
        ats_issues=score_result["ats_issues"],
        sections=sections,
    )

    # ── Step 6: Assemble Result ────────────────────────────────────────────────
    result = AnalysisResult(
        candidate_name=candidate_name,
        extracted_text=resume_text[:3000],   # Truncate for response size
        detected_sections={k: v[:500] for k, v in sections.items()},
        extracted_skills=resume_skills,
        jd_skills=jd_skills,
        jd_keywords=jd_keywords,
        overall_score=score_result["overall_score"],
        tfidf_similarity=match_result["tfidf_similarity"],
        semantic_similarity=match_result["semantic_similarity"],
        skill_match_score=match_result["skill_match_score"],
        keyword_coverage=match_result["keyword_coverage"],
        matched_skills=match_result["matched_skills"],
        missing_skills=match_result["missing_skills"],
        bonus_skills=match_result["bonus_skills"],
        section_scores=score_result["section_scores"],
        feedback=feedback_items,
        executive_summary=executive_summary,
        ats_score=score_result["ats_score"],
        ats_issues=score_result["ats_issues"],
    )

    # ── Step 7: Save History ───────────────────────────────────────────────────
    logger.info("Step 7: Saving to history...")
    await save_analysis(result.id, result.model_dump(mode="json"))

    logger.info(f"Analysis complete. Score: {result.overall_score}")
    return result
