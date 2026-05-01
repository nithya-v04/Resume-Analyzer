import { useState, useCallback } from 'react'
import { analyzeResume } from '../utils/api'
import type { AnalysisResult } from '../types'

type Status = 'idle' | 'uploading' | 'parsing' | 'analyzing' | 'scoring' | 'feedback' | 'done' | 'error'

const STATUS_LABELS: Record<Status, string> = {
  idle:      '',
  uploading: 'Uploading your resume...',
  parsing:   'Parsing resume content...',
  analyzing: 'Running NLP analysis...',
  scoring:   'Computing match scores...',
  feedback:  'Generating AI feedback...',
  done:      'Analysis complete!',
  error:     'Something went wrong',
}

const STATUS_SEQUENCE: Status[] = ['uploading', 'parsing', 'analyzing', 'scoring', 'feedback']

export function useAnalysis() {
  const [status, setStatus] = useState<Status>('idle')
  const [progress, setProgress] = useState(0)
  const [result, setResult] = useState<AnalysisResult | null>(null)
  const [error, setError] = useState<string | null>(null)

  const analyze = useCallback(async (
    file: File,
    jobDescription: string,
    candidateName?: string
  ) => {
    setStatus('uploading')
    setProgress(0)
    setError(null)
    setResult(null)

    // Simulate progressive status updates while awaiting the real API call
    let stepIndex = 0
    const stepInterval = setInterval(() => {
      stepIndex = Math.min(stepIndex + 1, STATUS_SEQUENCE.length - 1)
      setStatus(STATUS_SEQUENCE[stepIndex])
      setProgress(Math.round(((stepIndex + 1) / STATUS_SEQUENCE.length) * 85))
    }, 1800)

    try {
      const data = await analyzeResume(file, jobDescription, candidateName)
      clearInterval(stepInterval)
      setProgress(100)
      setStatus('done')
      setResult(data)
    } catch (err: any) {
      clearInterval(stepInterval)
      setStatus('error')
      const message =
        err?.response?.data?.detail ||
        err?.message ||
        'Analysis failed. Please check your file and try again.'
      setError(message)
    }
  }, [])

  const reset = useCallback(() => {
    setStatus('idle')
    setProgress(0)
    setResult(null)
    setError(null)
  }, [])

  return {
    status,
    statusLabel: STATUS_LABELS[status],
    progress,
    result,
    error,
    isLoading: !['idle', 'done', 'error'].includes(status),
    analyze,
    reset,
  }
}
