import React, { useCallback, useState } from 'react'
import { useDropzone } from 'react-dropzone'
import clsx from 'clsx'

interface UploadFormProps {
  onSubmit: (file: File, jobDescription: string, candidateName?: string) => void
  isLoading: boolean
}

const ACCEPTED_TYPES = {
  'application/pdf': ['.pdf'],
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
}

export default function UploadForm({ onSubmit, isLoading }: UploadFormProps) {
  const [file, setFile] = useState<File | null>(null)
  const [jobDescription, setJobDescription] = useState('')
  const [candidateName, setCandidateName] = useState('')
  const [jdError, setJdError] = useState('')

  const onDrop = useCallback((accepted: File[]) => {
    if (accepted.length > 0) setFile(accepted[0])
  }, [])

  const { getRootProps, getInputProps, isDragActive, fileRejections } = useDropzone({
    onDrop,
    accept: ACCEPTED_TYPES,
    maxFiles: 1,
    maxSize: 5 * 1024 * 1024,
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!file) return
    if (jobDescription.trim().length < 50) {
      setJdError('Please enter at least 50 characters for the job description.')
      return
    }
    setJdError('')
    onSubmit(file, jobDescription, candidateName || undefined)
  }

  const canSubmit = file && jobDescription.trim().length >= 50 && !isLoading

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* ── Candidate Name ── */}
      <div>
        <label className="block text-sm font-medium text-ink-300 mb-1.5">
          Candidate Name <span className="text-ink-500 font-normal">(optional)</span>
        </label>
        <input
          type="text"
          value={candidateName}
          onChange={e => setCandidateName(e.target.value)}
          placeholder="e.g. Alex Johnson"
          className="w-full px-4 py-2.5 rounded-xl bg-ink-800/80 border border-white/[0.08]
                     text-ink-100 placeholder-ink-500 text-sm
                     focus:outline-none focus:border-jade-500/60 focus:bg-ink-800
                     transition-all duration-200"
        />
      </div>

      {/* ── Dropzone ── */}
      <div>
        <label className="block text-sm font-medium text-ink-300 mb-1.5">
          Resume <span className="text-rose-400">*</span>
        </label>
        <div
          {...getRootProps()}
          className={clsx(
            'relative flex flex-col items-center justify-center gap-3',
            'border-2 border-dashed rounded-2xl p-8 cursor-pointer',
            'transition-all duration-200 group',
            isDragActive
              ? 'border-jade-500 bg-jade-500/10'
              : file
              ? 'border-jade-500/40 bg-jade-500/5'
              : 'border-white/[0.12] hover:border-white/25 hover:bg-white/[0.02]'
          )}
        >
          <input {...getInputProps()} />

          {file ? (
            <>
              <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-jade-500/15 text-jade-400">
                <FileIcon />
              </div>
              <div className="text-center">
                <p className="font-medium text-ink-100 text-sm">{file.name}</p>
                <p className="text-xs text-ink-400 mt-0.5">
                  {(file.size / 1024).toFixed(1)} KB
                </p>
              </div>
              <button
                type="button"
                onClick={e => { e.stopPropagation(); setFile(null) }}
                className="text-xs text-ink-400 hover:text-rose-400 transition-colors"
              >
                Remove
              </button>
            </>
          ) : (
            <>
              <div className={clsx(
                'flex items-center justify-center w-12 h-12 rounded-xl transition-colors',
                isDragActive ? 'bg-jade-500/20 text-jade-400' : 'bg-white/[0.05] text-ink-400 group-hover:text-ink-200'
              )}>
                <UploadIcon />
              </div>
              <div className="text-center">
                <p className="text-sm font-medium text-ink-200">
                  {isDragActive ? 'Drop it here' : 'Drag & drop your resume'}
                </p>
                <p className="text-xs text-ink-500 mt-1">or click to browse · PDF or DOCX · max 5 MB</p>
              </div>
            </>
          )}
        </div>

        {fileRejections.length > 0 && (
          <p className="mt-2 text-xs text-rose-400">
            {fileRejections[0].errors[0].message}
          </p>
        )}
      </div>

      {/* ── Job Description ── */}
      <div>
        <label className="block text-sm font-medium text-ink-300 mb-1.5">
          Job Description <span className="text-rose-400">*</span>
        </label>
        <textarea
          value={jobDescription}
          onChange={e => { setJobDescription(e.target.value); if (jdError) setJdError('') }}
          placeholder="Paste the full job description here — the more detail, the better the analysis..."
          rows={8}
          className="w-full px-4 py-3 rounded-xl bg-ink-800/80 border border-white/[0.08]
                     text-ink-100 placeholder-ink-500 text-sm resize-none
                     focus:outline-none focus:border-jade-500/60 focus:bg-ink-800
                     transition-all duration-200 leading-relaxed"
        />
        <div className="flex items-center justify-between mt-1.5">
          {jdError ? (
            <p className="text-xs text-rose-400">{jdError}</p>
          ) : (
            <span />
          )}
          <p className={clsx(
            'text-xs ml-auto',
            jobDescription.length < 50 ? 'text-ink-500' : 'text-jade-500'
          )}>
            {jobDescription.length} chars {jobDescription.length < 50 && `(${50 - jobDescription.length} more needed)`}
          </p>
        </div>
      </div>

      {/* ── Submit ── */}
      <button
        type="submit"
        disabled={!canSubmit}
        className="btn-primary w-full justify-center py-3 text-base"
      >
        {isLoading ? (
          <>
            <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            Analyzing...
          </>
        ) : (
          <>
            <SparkleIcon />
            Analyze Resume
          </>
        )}
      </button>
    </form>
  )
}

// ── Icons ─────────────────────────────────────────────────────────────────────
function UploadIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
      <polyline points="17 8 12 3 7 8"/>
      <line x1="12" y1="3" x2="12" y2="15"/>
    </svg>
  )
}

function FileIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
      <polyline points="14 2 14 8 20 8"/>
    </svg>
  )
}

function SparkleIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z"/>
      <path d="M5 3l.9 2.1L8 6l-2.1.9L5 9l-.9-2.1L2 6l2.1-.9L5 3z"/>
    </svg>
  )
}
