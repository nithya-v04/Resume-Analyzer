"""
Feedback Service
Generates AI-powered, actionable feedback using Claude (Anthropic) API.
Falls back to rule-based feedback if the API key is not configured.
"""

import os
import json
import logging
from typing import List, Dict, Any

from models.schemas import FeedbackItem

logger = logging.getLogger(__name__)


# ── Rule-based fallback feedback generators ──────────────────────────────────

def _rule_based_feedback(
    overall_score: float,
    matched_skills: List[str],
    missing_skills: List[str],
    ats_issues: List[str],
    sections: Dict[str, str],
) -> tuple[List[FeedbackItem], str]:
    """
    Generate structured feedback without LLM (fallback mode).
    """
    feedback_items: List[FeedbackItem] = []

    # Missing skills
    if missing_skills:
        top_missing = missing_skills[:5]
        feedback_items.append(FeedbackItem(
            category="Skills Gap",
            priority="high",
            suggestion=f"Add these missing skills to your resume: {', '.join(top_missing)}. "
                       f"If you have experience with them, highlight it explicitly.",
            impact="Could increase skill match score by 15–25 points"
        ))

    # Summary section
    if "summary" not in sections or len(sections.get("summary", "")) < 50:
        feedback_items.append(FeedbackItem(
            category="Resume Structure",
            priority="high",
            suggestion="Add a compelling 2–3 sentence professional summary at the top. "
                       "Tailor it specifically to the job description using keywords from the JD.",
            impact="Improves ATS keyword matching and recruiter first impression"
        ))

    # Keyword density
    if overall_score < 50:
        feedback_items.append(FeedbackItem(
            category="Keyword Optimization",
            priority="high",
            suggestion="Your resume has low keyword overlap with the job description. "
                       "Mirror the exact language and terminology used in the JD throughout your resume.",
            impact="Direct improvement to ATS score and recruiter match rate"
        ))
    elif overall_score < 70:
        feedback_items.append(FeedbackItem(
            category="Keyword Optimization",
            priority="medium",
            suggestion="Increase keyword coverage by incorporating more JD-specific terms "
                       "into your experience bullet points and skills section.",
            impact="Could push your score from medium to high match"
        ))

    # Quantification
    feedback_items.append(FeedbackItem(
        category="Impact & Metrics",
        priority="medium",
        suggestion="Quantify your achievements with numbers (e.g., 'Reduced load time by 40%', "
                   "'Managed a team of 8 engineers', 'Increased revenue by $2M'). "
                   "Metrics make your impact concrete and memorable.",
        impact="Significantly increases perceived value to hiring managers"
    ))

    # ATS issues
    for issue in ats_issues[:2]:
        feedback_items.append(FeedbackItem(
            category="ATS Compatibility",
            priority="high",
            suggestion=f"Fix ATS issue: {issue}",
            impact="Required for passing automated screening"
        ))

    # Action verbs
    feedback_items.append(FeedbackItem(
        category="Writing Quality",
        priority="low",
        suggestion="Start each bullet point with a strong action verb (Led, Architected, Delivered, "
                   "Optimized, Implemented, Launched). Avoid passive voice.",
        impact="Makes your contributions sound more impactful"
    ))

    # Score-based summary
    if overall_score >= 75:
        summary = (
            f"Your resume is a strong match ({overall_score:.0f}/100) for this role. "
            f"You match {len(matched_skills)} key skills. Focus on the missing skills and ATS issues "
            f"to push into the top tier of candidates."
        )
    elif overall_score >= 50:
        summary = (
            f"Your resume is a moderate match ({overall_score:.0f}/100) for this role. "
            f"There are meaningful gaps in {len(missing_skills)} skills and keyword coverage. "
            f"Addressing these with targeted edits could significantly improve your chances."
        )
    else:
        summary = (
            f"Your resume needs significant tailoring ({overall_score:.0f}/100) for this role. "
            f"You're missing {len(missing_skills)} key skills and your content doesn't closely align "
            f"with the job description. Consider a targeted rewrite addressing all high-priority items."
        )

    return feedback_items, summary


async def _llm_feedback(
    resume_text: str,
    jd_text: str,
    overall_score: float,
    matched_skills: List[str],
    missing_skills: List[str],
    ats_issues: List[str],
) -> tuple[List[FeedbackItem], str]:
    """
    Generate AI feedback using Anthropic Claude API.
    """
    api_key = os.getenv("ANTHROPIC_API_KEY")
    if not api_key:
        logger.warning("ANTHROPIC_API_KEY not set — using rule-based feedback")
        return None, None

    try:
        import anthropic

        client = anthropic.Anthropic(api_key=api_key)

        prompt = f"""You are an expert resume coach and ATS specialist. Analyze this resume against a job description and provide structured, actionable feedback.

OVERALL MATCH SCORE: {overall_score}/100
MATCHED SKILLS: {', '.join(matched_skills[:10]) if matched_skills else 'None'}
MISSING SKILLS: {', '.join(missing_skills[:10]) if missing_skills else 'None'}
ATS ISSUES: {'; '.join(ats_issues) if ats_issues else 'None'}

JOB DESCRIPTION (first 1000 chars):
{jd_text[:1000]}

RESUME (first 1500 chars):
{resume_text[:1500]}

Respond ONLY with a valid JSON object in this exact format:
{{
  "executive_summary": "2-3 sentence summary of the overall fit and top priority action",
  "feedback": [
    {{
      "category": "Skills Gap|Keyword Optimization|Resume Structure|Impact & Metrics|ATS Compatibility|Writing Quality",
      "priority": "high|medium|low",
      "suggestion": "Specific, actionable suggestion in 1-2 sentences",
      "impact": "Brief description of expected impact"
    }}
  ]
}}

Provide 4-6 feedback items. Be specific, direct, and actionable. Focus on what will most improve the candidate's chances."""

        message = client.messages.create(
            model="claude-opus-4-5",
            max_tokens=1000,
            messages=[{"role": "user", "content": prompt}]
        )

        raw = message.content[0].text.strip()
        # Strip markdown fences if present
        if raw.startswith("```"):
            raw = raw.split("```")[1]
            if raw.startswith("json"):
                raw = raw[4:]
        raw = raw.strip()

        data = json.loads(raw)

        feedback_items = [FeedbackItem(**item) for item in data.get("feedback", [])]
        summary = data.get("executive_summary", "")

        return feedback_items, summary

    except Exception as e:
        logger.error(f"Claude API feedback generation failed: {e}")
        return None, None


async def generate_feedback(
    resume_text: str,
    jd_text: str,
    overall_score: float,
    matched_skills: List[str],
    missing_skills: List[str],
    ats_issues: List[str],
    sections: Dict[str, str],
) -> tuple[List[FeedbackItem], str]:
    """
    Main entry point: try LLM feedback first, fall back to rule-based.
    """
    feedback, summary = await _llm_feedback(
        resume_text, jd_text, overall_score,
        matched_skills, missing_skills, ats_issues
    )

    if feedback:
        return feedback, summary

    # Fallback
    return _rule_based_feedback(
        overall_score, matched_skills, missing_skills, ats_issues, sections
    )
