"""
Matching Service
Computes similarity between resume and job description using:
- TF-IDF + cosine similarity (scikit-learn)
- Sentence transformer embeddings (semantic similarity)
- Skill overlap analysis
"""

import logging
from typing import List, Tuple, Dict
import numpy as np

logger = logging.getLogger(__name__)


def compute_tfidf_similarity(text1: str, text2: str) -> float:
    """
    Compute cosine similarity between two texts using TF-IDF vectors.
    Returns a score in [0, 1].
    """
    try:
        from sklearn.feature_extraction.text import TfidfVectorizer
        from sklearn.metrics.pairwise import cosine_similarity

        vectorizer = TfidfVectorizer(
            ngram_range=(1, 2),   # unigrams + bigrams
            stop_words="english",
            max_features=5000,
            sublinear_tf=True,    # log normalization
        )
        tfidf_matrix = vectorizer.fit_transform([text1, text2])
        score = cosine_similarity(tfidf_matrix[0:1], tfidf_matrix[1:2])[0][0]
        return float(score)
    except Exception as e:
        logger.error(f"TF-IDF computation error: {e}")
        return 0.0


def compute_semantic_similarity(text1: str, text2: str) -> float:
    """
    Compute semantic similarity using sentence-transformers.
    Falls back to TF-IDF if transformers not available.
    """
    try:
        from sentence_transformers import SentenceTransformer
        import torch

        # Use a lightweight, fast model
        model = SentenceTransformer("all-MiniLM-L6-v2")

        # Truncate to avoid memory issues
        t1 = text1[:2000]
        t2 = text2[:2000]

        embeddings = model.encode([t1, t2], convert_to_tensor=True)
        # Cosine similarity
        cos_sim = torch.nn.functional.cosine_similarity(
            embeddings[0].unsqueeze(0),
            embeddings[1].unsqueeze(0)
        ).item()
        return max(0.0, float(cos_sim))

    except ImportError:
        logger.warning("sentence-transformers not available, using TF-IDF for semantic similarity")
        return compute_tfidf_similarity(text1, text2)
    except Exception as e:
        logger.error(f"Semantic similarity error: {e}")
        return compute_tfidf_similarity(text1, text2)


def compute_skill_match(
    resume_skills: List[str],
    jd_skills: List[str]
) -> Tuple[List[str], List[str], List[str], float]:
    """
    Compare skill lists.
    Returns (matched_skills, missing_skills, bonus_skills, match_score_0_to_100).
    """
    resume_set = {s.lower() for s in resume_skills}
    jd_set = {s.lower() for s in jd_skills}

    matched = sorted(list(resume_set & jd_set))
    missing = sorted(list(jd_set - resume_set))
    bonus = sorted(list(resume_set - jd_set))   # extras the candidate has

    if not jd_set:
        skill_score = 0.0
    else:
        skill_score = (len(matched) / len(jd_set)) * 100

    return matched, missing, bonus, round(skill_score, 2)


def compute_keyword_coverage(resume_text: str, jd_keywords: List[str]) -> float:
    """
    What percentage of JD keywords appear in the resume?
    """
    if not jd_keywords:
        return 0.0

    resume_lower = resume_text.lower()
    hits = sum(1 for kw in jd_keywords if kw.lower() in resume_lower)
    return round((hits / len(jd_keywords)) * 100, 2)


def run_matching(
    resume_text: str,
    jd_text: str,
    resume_skills: List[str],
    jd_skills: List[str],
    jd_keywords: List[str],
) -> Dict:
    """
    Run the full matching pipeline.
    Returns a dict with all computed scores.
    """
    # Compute similarities
    tfidf_sim = compute_tfidf_similarity(resume_text, jd_text)
    semantic_sim = compute_semantic_similarity(resume_text, jd_text)

    # Skill analysis
    matched, missing, bonus, skill_score = compute_skill_match(resume_skills, jd_skills)

    # Keyword coverage
    keyword_cov = compute_keyword_coverage(resume_text, jd_keywords)

    return {
        "tfidf_similarity": round(tfidf_sim, 4),
        "semantic_similarity": round(semantic_sim, 4),
        "skill_match_score": skill_score,
        "keyword_coverage": keyword_cov,
        "matched_skills": matched,
        "missing_skills": missing,
        "bonus_skills": bonus,
    }
