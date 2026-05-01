import axios from 'axios'
import type { AnalysisResult, HistoryItem } from '../types'

const API_BASE = import.meta.env.VITE_API_URL || '/api/v1'

const client = axios.create({
  baseURL: API_BASE,
  timeout: 120_000,  // 2 min — LLM calls can be slow
})

export async function analyzeResume(
  resumeFile: File,
  jobDescription: string,
  candidateName?: string
): Promise<AnalysisResult> {
  const form = new FormData()
  form.append('resume', resumeFile)
  form.append('job_description', jobDescription)
  if (candidateName) form.append('candidate_name', candidateName)

  const { data } = await client.post<AnalysisResult>('/analyze', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
  return data
}

export async function fetchHistory(): Promise<HistoryItem[]> {
  const { data } = await client.get<{ analyses: HistoryItem[] }>('/history')
  return data.analyses
}

export async function fetchAnalysis(id: string): Promise<AnalysisResult> {
  const { data } = await client.get<AnalysisResult>(`/history/${id}`)
  return data
}
