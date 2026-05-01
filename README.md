# ResumeIQ — AI Resume Analyzer

> Production-ready resume analysis: ATS scoring, skill gap detection, and AI-powered feedback powered by FastAPI + React + Claude AI.

![Stack](https://img.shields.io/badge/Backend-FastAPI-009688?style=flat-square)
![Stack](https://img.shields.io/badge/Frontend-React%20%2B%20Vite-61DAFB?style=flat-square)
![Stack](https://img.shields.io/badge/AI-Claude%20%2B%20spaCy-blueviolet?style=flat-square)

---

## Project Structure

```
resume-analyzer/
├── backend/
│   ├── main.py                    # FastAPI app entry point
│   ├── requirements.txt
│   ├── .env.example
│   ├── routes/
│   │   ├── analyze.py             # POST /api/v1/analyze
│   │   └── history.py             # GET /api/v1/history
│   ├── services/
│   │   ├── parsing_service.py     # PDF/DOCX text extraction
│   │   ├── nlp_service.py         # spaCy + skill taxonomy
│   │   ├── matching_service.py    # TF-IDF + semantic similarity
│   │   ├── scoring_service.py     # Weighted ATS scoring
│   │   ├── feedback_service.py    # Claude API feedback
│   │   └── history_service.py     # In-memory / MongoDB storage
│   ├── models/
│   │   └── schemas.py             # Pydantic request/response models
│   └── utils/
│       └── pipeline.py            # Orchestrates all services
│
└── frontend/
    ├── index.html
    ├── vite.config.ts
    ├── tailwind.config.js
    ├── package.json
    └── src/
        ├── App.tsx                # Root component + layout
        ├── main.tsx
        ├── index.css
        ├── types.ts               # TypeScript interfaces
        ├── hooks/
        │   └── useAnalysis.ts     # Analysis state + API hook
        ├── utils/
        │   └── api.ts             # Axios API client
        ├── components/
        │   ├── UploadForm.tsx     # Drag & drop + JD form
        │   ├── LoadingIndicator.tsx
        │   ├── ScoreRing.tsx      # Animated score circle
        │   ├── SkillsPanel.tsx    # Matched/missing/bonus skills
        │   ├── FeedbackPanel.tsx  # AI feedback accordion
        │   ├── ScoreBreakdown.tsx # Bar + Radar charts
        │   ├── AtsIssuesPanel.tsx
        │   └── HistoryPanel.tsx
        └── pages/
            └── ResultsDashboard.tsx  # Full results view
```

---

## Quick Start

### Prerequisites

- Python 3.10+
- Node.js 18+
- (Optional) MongoDB for persistent history

---

### 1. Clone and enter directory

```bash
git clone https://github.com/yourname/resume-analyzer.git
cd resume-analyzer
```

---

### 2. Backend Setup

```bash
cd backend

# Create and activate virtual environment
python -m venv venv
source venv/bin/activate    # Windows: venv\Scripts\activate

# Install Python dependencies
pip install -r requirements.txt

# Download spaCy English model
python -m spacy download en_core_web_sm

# Configure environment variables
cp .env.example .env
# Edit .env and set ANTHROPIC_API_KEY (get from https://console.anthropic.com/)

# Start the backend
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

Backend will be live at: http://localhost:8000
API docs: http://localhost:8000/docs

---

### 3. Frontend Setup

```bash
# Open a new terminal
cd frontend

# Install Node dependencies
npm install

# Configure (optional — defaults work for local dev)
cp .env.example .env

# Start the Vite dev server
npm run dev
```

Frontend will be live at: http://localhost:5173

---

## Environment Variables

### Backend (`backend/.env`)

| Variable | Required | Description |
|---|---|---|
| `ANTHROPIC_API_KEY` | Recommended | Claude API key for AI feedback. If not set, falls back to rule-based feedback. |
| `MONGODB_URI` | Optional | MongoDB connection string. Leave empty for in-memory storage. |
| `HOST` | No | Server host. Default: `0.0.0.0` |
| `PORT` | No | Server port. Default: `8000` |

### Frontend (`frontend/.env`)

| Variable | Required | Description |
|---|---|---|
| `VITE_API_URL` | No | Backend API base URL. Default: `/api/v1` (proxied by Vite) |

---

## API Reference

### `POST /api/v1/analyze`

Analyzes a resume against a job description.

**Request** (multipart/form-data):

| Field | Type | Required | Description |
|---|---|---|---|
| `resume` | File | Yes | PDF or DOCX file (max 5MB) |
| `job_description` | string | Yes | Job description text (min 50 chars) |
| `candidate_name` | string | No | Optional name for history |

**Sample cURL:**

```bash
curl -X POST http://localhost:8000/api/v1/analyze \
  -F "resume=@/path/to/resume.pdf" \
  -F "job_description=We are looking for a Senior Python Engineer with 5+ years of experience in FastAPI, PostgreSQL, Docker, and Kubernetes. Experience with ML pipelines and AWS is a plus." \
  -F "candidate_name=Alex Johnson"
```

**Sample Response:**

```json
{
  "id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  "timestamp": "2024-01-15T10:30:00Z",
  "candidate_name": "Alex Johnson",
  "overall_score": 72.5,
  "ats_score": 78.0,
  "skill_match_score": 66.7,
  "keyword_coverage": 71.2,
  "tfidf_similarity": 0.612,
  "semantic_similarity": 0.741,
  "matched_skills": ["python", "fastapi", "docker", "aws"],
  "missing_skills": ["kubernetes", "postgresql", "ml pipelines"],
  "bonus_skills": ["react", "typescript", "redis"],
  "extracted_skills": ["python", "fastapi", "docker", "aws", "react", "typescript", "redis"],
  "jd_skills": ["python", "fastapi", "postgresql", "docker", "kubernetes", "aws"],
  "section_scores": [
    { "section": "Skills Match",       "score": 66.7, "weight": 0.35, "weighted_score": 23.3 },
    { "section": "Semantic Relevance", "score": 74.1, "weight": 0.25, "weighted_score": 18.5 },
    { "section": "Keyword Coverage",   "score": 71.2, "weight": 0.20, "weighted_score": 14.2 },
    { "section": "Lexical Overlap",    "score": 61.2, "weight": 0.10, "weighted_score":  6.1 },
    { "section": "Resume Completeness","score": 100.0,"weight": 0.10, "weighted_score": 10.0 }
  ],
  "executive_summary": "Alex's resume is a solid match for this role at 72.5/100. The candidate covers most core Python backend skills but is missing Kubernetes and PostgreSQL which are explicitly required. Adding these and tailoring the summary will push into the top tier.",
  "feedback": [
    {
      "category": "Skills Gap",
      "priority": "high",
      "suggestion": "Add Kubernetes and PostgreSQL to your resume. If you have hands-on experience, create bullet points describing specific deployments or schema designs.",
      "impact": "Could increase skill match from 66% to 83%"
    },
    {
      "category": "Keyword Optimization",
      "priority": "medium",
      "suggestion": "Mirror the JD's specific language: use 'ML pipelines' rather than 'machine learning workflows', and 'distributed systems' explicitly.",
      "impact": "Improves ATS keyword matching score"
    }
  ],
  "ats_issues": [],
  "detected_sections": {
    "summary": "Experienced backend engineer...",
    "experience": "Senior Software Engineer at ...",
    "skills": "Python, FastAPI, Docker...",
    "education": "B.S. Computer Science..."
  }
}
```

---

### `GET /api/v1/history`

Returns the 20 most recent analyses.

### `GET /api/v1/history/{id}`

Returns the full analysis for a specific ID.

### `GET /health`

Health check endpoint.

---

## Scoring System

The overall score is a weighted composite:

| Dimension | Weight | Description |
|---|---|---|
| Skill Match | 35% | % of JD skills found in resume |
| Semantic Similarity | 25% | Embedding-based relevance (sentence-transformers) |
| Keyword Coverage | 20% | % of JD keywords present in resume |
| Lexical Overlap | 10% | TF-IDF cosine similarity |
| Resume Completeness | 10% | Has summary, experience, education, skills sections |

**ATS Score** is computed separately based on:
- Missing key sections (−10 each)
- Missing skills (−1.5 per skill, capped at −25)
- Resume too short/long
- Missing contact info (email, phone)

---

## Production Deployment

### Backend (e.g. Render, Railway, Fly.io)

```bash
# Dockerfile (add to backend/)
FROM python:3.11-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
RUN python -m spacy download en_core_web_sm
COPY . .
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
```

### Frontend (e.g. Vercel, Netlify)

```bash
cd frontend
npm run build
# Deploy the `dist/` folder
# Set VITE_API_URL=https://your-backend-url.com/api/v1 in Vercel env vars
```

---

## Tech Stack

| Layer | Technology |
|---|---|
| API Framework | FastAPI (Python) |
| NLP | spaCy + TF-IDF (scikit-learn) |
| Embeddings | sentence-transformers (all-MiniLM-L6-v2) |
| LLM Feedback | Anthropic Claude (fallback: rule-based) |
| File Parsing | pdfplumber + python-docx |
| Database | In-memory (default) / MongoDB (optional) |
| Frontend | React 18 + TypeScript + Vite |
| Styling | Tailwind CSS |
| Charts | Recharts |
| File Upload | react-dropzone |

---

## License

MIT
