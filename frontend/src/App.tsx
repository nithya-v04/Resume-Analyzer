import React from 'react'
import { useAnalysis } from './hooks/useAnalysis'
import UploadForm from './components/UploadForm'
import LoadingIndicator from './components/LoadingIndicator'
import HistoryPanel from './components/HistoryPanel'
import ResultsDashboard from './pages/ResultsDashboard'

export default function App() {
  const { status, statusLabel, progress, result, error, isLoading, analyze, reset } = useAnalysis()

  // Show results dashboard
  if (status === 'done' && result) {
    return <ResultsDashboard result={result} onReset={reset} />
  }

  return (
    <div className="min-h-screen flex flex-col">
      {/* ── Nav ── */}
      <header className="border-b border-white/[0.06] px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-jade-500 to-jade-600 flex items-center justify-center shadow-lg shadow-jade-500/30">
              <span className="text-white text-xs font-bold">R</span>
            </div>
            <span className="font-bold text-ink-100 tracking-tight">ResumeIQ</span>
            <span className="hidden sm:inline text-xs text-ink-500 border border-white/[0.08] rounded-full px-2 py-0.5 ml-1">
              AI-Powered
            </span>
          </div>
          <nav className="flex items-center gap-1 text-sm">
            <a href="https://github.com" target="_blank" rel="noopener noreferrer" className="btn-ghost text-xs">
              GitHub
            </a>
          </nav>
        </div>
      </header>

      {/* ── Main content ── */}
      <main className="flex-1 px-4 py-10">
        <div className="max-w-7xl mx-auto">
          {/* Hero */}
          <div className="text-center mb-10 animate-fade-in">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-jade-500/10 border border-jade-500/20 text-jade-400 text-xs font-medium mb-4">
              <span className="w-1.5 h-1.5 rounded-full bg-jade-400 animate-pulse" />
              Powered by Claude AI + spaCy NLP
            </div>
            <h1 className="text-4xl sm:text-5xl font-bold text-ink-50 leading-tight mb-3">
              Know exactly how your<br />
              <span className="text-gradient">resume stacks up</span>
            </h1>
            <p className="text-ink-400 text-lg max-w-xl mx-auto leading-relaxed">
              Upload your resume, paste a job description, and get your ATS score,
              skill gaps, and AI-powered suggestions in seconds.
            </p>
          </div>

          {/* Content grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
            {/* Upload panel */}
            <div className="lg:col-span-2">
              <div className="glass-card p-6 animate-slide-up">
                {isLoading ? (
                  <LoadingIndicator label={statusLabel} progress={progress} />
                ) : (
                  <>
                    {error && (
                      <div className="mb-5 p-4 rounded-xl bg-rose-500/10 border border-rose-500/25 flex items-start gap-3">
                        <span className="text-rose-400 text-lg mt-0.5">⚠</span>
                        <div>
                          <p className="text-sm font-medium text-rose-300">Analysis failed</p>
                          <p className="text-sm text-rose-400/80 mt-0.5 leading-relaxed">{error}</p>
                        </div>
                      </div>
                    )}
                    <UploadForm onSubmit={analyze} isLoading={isLoading} />
                  </>
                )}
              </div>
            </div>

            {/* Sidebar */}
            <div className="lg:col-span-1 space-y-4 animate-slide-up animate-delay-100">
              {/* How it works */}
              <div className="glass-card p-5">
                <h3 className="text-sm font-semibold text-ink-200 mb-4">How it works</h3>
                <ol className="space-y-3">
                  {[
                    { n: '01', title: 'Upload Resume',    desc: 'PDF or DOCX format' },
                    { n: '02', title: 'Paste Job Description', desc: 'From any job board' },
                    { n: '03', title: 'Get Your Score',  desc: 'ATS + match analysis' },
                    { n: '04', title: 'Act on Feedback', desc: 'AI-powered suggestions' },
                  ].map(step => (
                    <li key={step.n} className="flex items-start gap-3">
                      <span className="font-mono text-xs text-jade-500 mt-0.5 flex-shrink-0 font-semibold">
                        {step.n}
                      </span>
                      <div>
                        <p className="text-sm font-medium text-ink-200">{step.title}</p>
                        <p className="text-xs text-ink-500">{step.desc}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>

              {/* Feature pills */}
              <div className="glass-card p-5">
                <h3 className="text-sm font-semibold text-ink-200 mb-3">What you get</h3>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    'ATS Score', 'Skill Gaps', 'TF-IDF Match', 'Semantic AI',
                    'Keyword Coverage', 'AI Feedback', 'Section Analysis', 'History',
                  ].map(feature => (
                    <span key={feature} className="text-[11px] px-2 py-0.5 rounded-full bg-ink-700/60 text-ink-400 border border-white/[0.06]">
                      {feature}
                    </span>
                  ))}
                </div>
              </div>

              {/* History */}
              <HistoryPanel />
            </div>
          </div>
        </div>
      </main>

      {/* ── Footer ── */}
      <footer className="border-t border-white/[0.06] px-6 py-4 mt-8">
        <div className="max-w-7xl mx-auto flex items-center justify-between text-xs text-ink-600">
          <span>ResumeIQ © 2024 — Built with FastAPI + React + Claude AI</span>
          <span>v1.0.0</span>
        </div>
      </footer>
    </div>
  )
}
