export interface SectionScore {
  section: string
  score: number
  weight: number
  weighted_score: number
}

export interface FeedbackItem {
  category: string
  priority: 'high' | 'medium' | 'low'
  suggestion: string
  impact: string
}

export interface AnalysisResult {
  id: string
  timestamp: string
  candidate_name: string | null

  extracted_text: string
  detected_sections: Record<string, string>
  extracted_skills: string[]

  jd_skills: string[]
  jd_keywords: string[]

  overall_score: number
  tfidf_similarity: number
  semantic_similarity: number
  skill_match_score: number
  keyword_coverage: number

  matched_skills: string[]
  missing_skills: string[]
  bonus_skills: string[]

  section_scores: SectionScore[]
  feedback: FeedbackItem[]
  executive_summary: string

  ats_score: number
  ats_issues: string[]
}

export interface HistoryItem {
  id: string
  timestamp: string
  candidate_name: string | null
  overall_score: number
  ats_score: number
  matched_skills: string[]
  missing_skills: string[]
}
