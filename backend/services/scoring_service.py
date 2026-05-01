"""
Scoring Service
Computes the overall ATS score and section-level scores using a weighted system.
"""

from typing import List, Dict, Tuple
from models.schemas import SectionScore


# ── Scoring Weights ─────────────────────────────────────────────────────────
# Total weights should sum to 1.0
SCORE_WEIGHTS = {
    "skill_match":        0.35,   # Skills are the most important ATS signal
    "semantic_similarity": 0.25,  # Overall relevance to JD
    "keyword_coverage":   0.20,   # JD keyword presence in resume
    "tfidf_similarity":   0.10,   # Lexical overlap
    "section_completeness": 0.10, # Has key sections (summary, experience, education, skills)
}

# ATS checks — things that hurt ATS parsing
ATS_PENALIZING_PATTERNS = [
    ("No summary/objective section", "summary"),
    ("No skills section found", "skills"),
    ("No experience section found", "experience"),
    ("No education section found", "education"),
]


def compute_section_completeness(sections: Dict[str, str]) -> float:
    """
    Score how complete the resume's sections are.
    Key sections: summary, experience, education, skills.
    """
    key_sections = ["summary", "experience", "education", "skills"]
    present = sum(1 for s in key_sections if s in sections and len(sections[s]) > 30)
    return (present / len(key_sections)) * 100


def compute_section_scores(
    sections: Dict[str, str],
    skill_match_score: float,
    keyword_coverage: float,
    tfidf_similarity: float,
    semantic_similarity: float,
) -> List[SectionScore]:
    """
    Build per-dimension score breakdown for the dashboard chart.
    """
    section_completeness = compute_section_completeness(sections)

    raw_scores = {
        "Skills Match":       skill_match_score,
        "Semantic Relevance": semantic_similarity * 100,
        "Keyword Coverage":   keyword_coverage,
        "Lexical Overlap":    tfidf_similarity * 100,
        "Resume Completeness": section_completeness,
    }

    weights_map = {
        "Skills Match":        SCORE_WEIGHTS["skill_match"],
        "Semantic Relevance":  SCORE_WEIGHTS["semantic_similarity"],
        "Keyword Coverage":    SCORE_WEIGHTS["keyword_coverage"],
        "Lexical Overlap":     SCORE_WEIGHTS["tfidf_similarity"],
        "Resume Completeness": SCORE_WEIGHTS["section_completeness"],
    }

    result = []
    for name, score in raw_scores.items():
        weight = weights_map[name]
        result.append(SectionScore(
            section=name,
            score=round(score, 1),
            weight=weight,
            weighted_score=round(score * weight, 1),
        ))
    return result


def compute_ats_score(
    sections: Dict[str, str],
    resume_text: str,
    matched_skills: List[str],
    missing_skills: List[str],
) -> Tuple[float, List[str]]:
    """
    Compute a separate ATS (Applicant Tracking System) friendliness score.
    Checks for common ATS-unfriendly patterns and missing elements.
    Returns (ats_score, list_of_issues).
    """
    issues: List[str] = []
    deductions = 0.0

    # Section checks
    for issue_label, section_key in ATS_PENALIZING_PATTERNS:
        if section_key not in sections or len(sections.get(section_key, "")) < 30:
            issues.append(issue_label)
            deductions += 10

    # Skill checks
    if len(missing_skills) > 10:
        issues.append(f"Missing {len(missing_skills)} key skills from job description")
        deductions += min(len(missing_skills) * 1.5, 25)
    elif len(missing_skills) > 5:
        issues.append(f"Missing {len(missing_skills)} skills from job description")
        deductions += len(missing_skills) * 1.5

    # Keyword density check (very short resumes)
    word_count = len(resume_text.split())
    if word_count < 300:
        issues.append("Resume appears too short (< 300 words) — may not pass ATS filters")
        deductions += 15
    elif word_count > 1500:
        issues.append("Resume may be too long (> 1,500 words) — consider condensing")
        deductions += 5

    # Contact info check
    import re
    if not re.search(r"[\w._%+-]+@[\w.-]+\.[a-zA-Z]{2,}", resume_text):
        issues.append("No email address detected — ATS cannot contact you")
        deductions += 10

    if not re.search(r"\+?[\d\s\-().]{7,15}", resume_text):
        issues.append("No phone number detected")
        deductions += 5

    ats_score = max(0.0, 100.0 - deductions)
    return round(ats_score, 1), issues


def compute_overall_score(
    skill_match_score: float,
    semantic_similarity: float,
    keyword_coverage: float,
    tfidf_similarity: float,
    section_completeness: float,
) -> float:
    """
    Weighted overall score combining all signals.
    """
    overall = (
        skill_match_score        * SCORE_WEIGHTS["skill_match"] +
        (semantic_similarity * 100) * SCORE_WEIGHTS["semantic_similarity"] +
        keyword_coverage         * SCORE_WEIGHTS["keyword_coverage"] +
        (tfidf_similarity * 100) * SCORE_WEIGHTS["tfidf_similarity"] +
        section_completeness     * SCORE_WEIGHTS["section_completeness"]
    )
    return round(min(overall, 100.0), 1)


def run_scoring(
    sections: Dict[str, str],
    resume_text: str,
    matched_skills: List[str],
    missing_skills: List[str],
    skill_match_score: float,
    semantic_similarity: float,
    keyword_coverage: float,
    tfidf_similarity: float,
) -> Dict:
    """Run the full scoring pipeline."""
    section_completeness = compute_section_completeness(sections)

    overall_score = compute_overall_score(
        skill_match_score, semantic_similarity, keyword_coverage,
        tfidf_similarity, section_completeness
    )

    section_scores = compute_section_scores(
        sections, skill_match_score, keyword_coverage,
        tfidf_similarity, semantic_similarity
    )

    ats_score, ats_issues = compute_ats_score(
        sections, resume_text, matched_skills, missing_skills
    )

    return {
        "overall_score": overall_score,
        "section_scores": section_scores,
        "ats_score": ats_score,
        "ats_issues": ats_issues,
    }
