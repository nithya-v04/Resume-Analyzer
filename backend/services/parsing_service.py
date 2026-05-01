"""
Resume Parsing Service
Extracts text and sections from PDF and DOCX files.
"""

import re
import io
from typing import Dict, Tuple
import logging

logger = logging.getLogger(__name__)

# Section header patterns (order matters — more specific first)
SECTION_PATTERNS = {
    "contact": r"(?i)^(contact|personal\s+info(rmation)?|about\s+me)",
    "summary": r"(?i)^(summary|objective|profile|professional\s+summary|career\s+objective|about)",
    "experience": r"(?i)^(experience|work\s+experience|employment|work\s+history|professional\s+experience|career)",
    "education": r"(?i)^(education|academic|qualification|degree)",
    "skills": r"(?i)^(skills|technical\s+skills|core\s+competencies|competencies|technologies|tools)",
    "projects": r"(?i)^(projects?|portfolio|personal\s+projects?|key\s+projects?)",
    "certifications": r"(?i)^(certif(ications?|icates?)|licenses?|credentials)",
    "achievements": r"(?i)^(achievements?|awards?|honors?|recognition)",
    "languages": r"(?i)^(languages?|language\s+proficiency)",
    "interests": r"(?i)^(interests?|hobbies|activities|extracurricular)",
}


def parse_pdf(file_bytes: bytes) -> str:
    """Extract text from PDF bytes using pdfplumber."""
    try:
        import pdfplumber
        text_parts = []
        with pdfplumber.open(io.BytesIO(file_bytes)) as pdf:
            for page in pdf.pages:
                page_text = page.extract_text()
                if page_text:
                    text_parts.append(page_text)
        return "\n".join(text_parts)
    except ImportError:
        logger.error("pdfplumber not installed")
        raise RuntimeError("PDF parsing library not available. Install pdfplumber.")
    except Exception as e:
        logger.error(f"PDF parsing error: {e}")
        raise RuntimeError(f"Failed to parse PDF: {str(e)}")


def parse_docx(file_bytes: bytes) -> str:
    """Extract text from DOCX bytes using python-docx."""
    try:
        from docx import Document
        doc = Document(io.BytesIO(file_bytes))
        paragraphs = [para.text for para in doc.paragraphs if para.text.strip()]
        # Also extract text from tables
        for table in doc.tables:
            for row in table.rows:
                for cell in row.cells:
                    if cell.text.strip():
                        paragraphs.append(cell.text.strip())
        return "\n".join(paragraphs)
    except ImportError:
        logger.error("python-docx not installed")
        raise RuntimeError("DOCX parsing library not available. Install python-docx.")
    except Exception as e:
        logger.error(f"DOCX parsing error: {e}")
        raise RuntimeError(f"Failed to parse DOCX: {str(e)}")


def extract_sections(text: str) -> Dict[str, str]:
    """
    Split resume text into labeled sections using header detection.
    Returns dict of section_name -> section_content.
    """
    lines = text.split("\n")
    sections: Dict[str, str] = {}
    current_section = "header"
    current_content: list[str] = []

    for line in lines:
        stripped = line.strip()
        if not stripped:
            current_content.append("")
            continue

        # Check if this line looks like a section header
        matched_section = None
        for section_name, pattern in SECTION_PATTERNS.items():
            # Section headers are usually short (< 50 chars) and match pattern
            if re.match(pattern, stripped) and len(stripped) < 60:
                matched_section = section_name
                break

        if matched_section:
            # Save previous section
            if current_content:
                sections[current_section] = "\n".join(current_content).strip()
            current_section = matched_section
            current_content = []
        else:
            current_content.append(line)

    # Save last section
    if current_content:
        sections[current_section] = "\n".join(current_content).strip()

    return sections


def parse_resume(file_bytes: bytes, filename: str) -> Tuple[str, Dict[str, str]]:
    """
    Main entry point: parse resume file, return (full_text, sections).
    """
    filename_lower = filename.lower()

    if filename_lower.endswith(".pdf"):
        text = parse_pdf(file_bytes)
    elif filename_lower.endswith((".docx", ".doc")):
        text = parse_docx(file_bytes)
    else:
        raise ValueError(f"Unsupported file type: {filename}. Use PDF or DOCX.")

    if not text or len(text.strip()) < 50:
        raise ValueError("Could not extract meaningful text from the resume. Ensure the file is not image-based or corrupted.")

    # Clean up excessive whitespace
    text = re.sub(r"\n{3,}", "\n\n", text)
    text = re.sub(r" {2,}", " ", text)

    sections = extract_sections(text)
    return text, sections
