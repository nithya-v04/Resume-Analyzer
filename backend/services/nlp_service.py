"""
NLP Service
Handles skill extraction, keyword mining, and text preprocessing.
Uses spaCy for NER and a curated skill taxonomy for keyword matching.
"""

import re
import logging
from typing import List, Set, Tuple
from functools import lru_cache

logger = logging.getLogger(__name__)

# ─── Skill Taxonomy ──────────────────────────────────────────────────────────
# Comprehensive keyword list for technical and soft skills
SKILL_TAXONOMY = {
    # Programming Languages
    "python", "javascript", "typescript", "java", "c++", "c#", "go", "rust",
    "ruby", "php", "swift", "kotlin", "scala", "r", "matlab", "perl",
    "bash", "shell", "powershell",

    # Web Frameworks & Libraries
    "react", "vue", "angular", "next.js", "nuxt", "svelte", "django",
    "fastapi", "flask", "express", "nestjs", "spring", "laravel", "rails",
    "asp.net", "jquery", "redux", "graphql", "rest", "restful",

    # Data & ML
    "machine learning", "deep learning", "nlp", "computer vision",
    "tensorflow", "pytorch", "keras", "scikit-learn", "pandas", "numpy",
    "matplotlib", "seaborn", "hugging face", "transformers", "bert", "gpt",
    "data analysis", "data science", "data engineering", "etl",
    "feature engineering", "model deployment", "mlops",

    # Databases
    "sql", "postgresql", "mysql", "sqlite", "mongodb", "redis", "cassandra",
    "elasticsearch", "dynamodb", "oracle", "firebase", "supabase", "neo4j",

    # Cloud & DevOps
    "aws", "azure", "gcp", "google cloud", "docker", "kubernetes",
    "terraform", "ansible", "jenkins", "github actions", "ci/cd",
    "linux", "nginx", "apache", "microservices", "serverless",

    # Tools & Platforms
    "git", "github", "gitlab", "bitbucket", "jira", "confluence",
    "slack", "notion", "figma", "postman", "swagger", "vscode",

    # Soft Skills
    "leadership", "communication", "teamwork", "problem solving",
    "critical thinking", "project management", "agile", "scrum",
    "time management", "collaboration", "mentoring", "stakeholder management",

    # Other Tech
    "api", "websocket", "oauth", "jwt", "grpc", "kafka", "rabbitmq",
    "celery", "airflow", "spark", "hadoop", "tableau", "power bi",
    "blockchain", "web3", "solidity", "cybersecurity", "network security",
    "system design", "distributed systems", "architecture",
}

# Multi-word skills need special handling
MULTI_WORD_SKILLS = {s for s in SKILL_TAXONOMY if " " in s or "." in s}
SINGLE_WORD_SKILLS = {s for s in SKILL_TAXONOMY if " " not in s and "." not in s}


class NLPService:
    _spacy_nlp = None
    _loaded = False

    @classmethod
    def preload(cls):
        """Pre-load spaCy model at startup."""
        try:
            import spacy
            cls._spacy_nlp = spacy.load("en_core_web_sm")
            cls._loaded = True
            logger.info("spaCy model loaded: en_core_web_sm")
        except Exception as e:
            logger.warning(f"spaCy model not available: {e}. Falling back to regex extraction.")
            cls._loaded = False

    @classmethod
    def _get_nlp(cls):
        if not cls._loaded:
            cls.preload()
        return cls._spacy_nlp

    @classmethod
    def extract_skills(cls, text: str) -> List[str]:
        """
        Extract skills from text using:
        1. spaCy NER for organization/product names
        2. Taxonomy keyword matching (case-insensitive)
        """
        text_lower = text.lower()
        found_skills: Set[str] = set()

        # ── Multi-word skill matching ──
        for skill in MULTI_WORD_SKILLS:
            # Use word boundaries for cleaner matching
            pattern = r"\b" + re.escape(skill) + r"\b"
            if re.search(pattern, text_lower):
                found_skills.add(skill)

        # ── Single-word skill matching ──
        # Tokenize and check against taxonomy
        tokens = set(re.findall(r"\b[a-z][a-z0-9+#.]*\b", text_lower))
        for token in tokens:
            if token in SINGLE_WORD_SKILLS:
                found_skills.add(token)

        # ── spaCy NER for additional entities ──
        nlp = cls._get_nlp()
        if nlp:
            try:
                doc = nlp(text[:5000])  # Cap for performance
                for ent in doc.ents:
                    if ent.label_ in ("ORG", "PRODUCT", "GPE"):
                        skill_candidate = ent.text.lower().strip()
                        if skill_candidate in SKILL_TAXONOMY:
                            found_skills.add(skill_candidate)
            except Exception as e:
                logger.warning(f"spaCy processing error: {e}")

        return sorted(list(found_skills))

    @classmethod
    def extract_keywords(cls, text: str, top_n: int = 30) -> List[str]:
        """Extract important keywords using TF-IDF style frequency analysis."""
        # Simple keyword extraction using word frequency after stopword removal
        stopwords = {
            "the", "a", "an", "and", "or", "but", "in", "on", "at", "to",
            "for", "of", "with", "by", "from", "is", "are", "was", "were",
            "be", "been", "have", "has", "had", "do", "does", "did", "will",
            "would", "could", "should", "may", "might", "shall", "can",
            "not", "no", "nor", "so", "yet", "both", "either", "neither",
            "each", "few", "more", "most", "other", "such", "than", "too",
            "very", "just", "as", "its", "our", "their", "we", "you", "i",
            "he", "she", "it", "they", "who", "which", "that", "this",
            "also", "into", "through", "during", "before", "after", "above",
            "below", "up", "down", "out", "off", "over", "under",
        }

        words = re.findall(r"\b[a-zA-Z][a-zA-Z+#.]{2,}\b", text.lower())
        freq: dict = {}
        for word in words:
            if word not in stopwords:
                freq[word] = freq.get(word, 0) + 1

        sorted_words = sorted(freq.items(), key=lambda x: x[1], reverse=True)
        return [word for word, _ in sorted_words[:top_n]]

    @classmethod
    def preprocess_text(cls, text: str) -> str:
        """Clean and normalize text for similarity computation."""
        text = text.lower()
        text = re.sub(r"[^\w\s]", " ", text)
        text = re.sub(r"\s+", " ", text).strip()
        return text
