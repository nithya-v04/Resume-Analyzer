import React from 'react'

interface LoadingIndicatorProps {
  label: string
  progress: number
}

const STEPS = [
  { key: 'uploading', label: 'Uploading' },
  { key: 'parsing',   label: 'Parsing' },
  { key: 'analyzing', label: 'NLP Analysis' },
  { key: 'scoring',   label: 'Scoring' },
  { key: 'feedback',  label: 'AI Feedback' },
]

export default function LoadingIndicator({ label, progress }: LoadingIndicatorProps) {
  const currentStep = Math.floor((progress / 100) * STEPS.length)

  return (
    <div className="flex flex-col items-center py-12 animate-fade-in">
      {/* Animated ring */}
      <div className="relative flex items-center justify-center w-24 h-24 mb-8">
        <div className="absolute inset-0 rounded-full border-2 border-jade-500/20 animate-pulse-ring" />
        <div className="absolute inset-0 rounded-full border-2 border-jade-500/10 animate-pulse-ring animate-delay-500" />
        <svg className="w-24 h-24 -rotate-90" viewBox="0 0 96 96">
          <circle
            cx="48" cy="48" r="44"
            fill="none"
            stroke="rgba(16,185,129,0.15)"
            strokeWidth="3"
          />
          <circle
            cx="48" cy="48" r="44"
            fill="none"
            stroke="rgb(16,185,129)"
            strokeWidth="3"
            strokeLinecap="round"
            strokeDasharray={`${2 * Math.PI * 44}`}
            strokeDashoffset={`${2 * Math.PI * 44 * (1 - progress / 100)}`}
            className="transition-all duration-700 ease-out"
          />
        </svg>
        <span className="absolute text-lg font-semibold font-mono text-jade-400">
          {progress}%
        </span>
      </div>

      {/* Status label */}
      <p className="text-ink-200 font-medium text-base mb-1">{label}</p>
      <p className="text-ink-500 text-sm">This may take up to 30 seconds</p>

      {/* Step progress */}
      <div className="flex items-center gap-1.5 mt-8">
        {STEPS.map((step, i) => (
          <React.Fragment key={step.key}>
            <div className="flex flex-col items-center gap-1">
              <div className={[
                'w-2 h-2 rounded-full transition-all duration-500',
                i < currentStep
                  ? 'bg-jade-500 scale-100'
                  : i === currentStep
                  ? 'bg-jade-400 scale-125 shadow-lg shadow-jade-500/50'
                  : 'bg-ink-700'
              ].join(' ')} />
              <span className={[
                'text-[10px] font-medium transition-colors',
                i <= currentStep ? 'text-jade-400' : 'text-ink-600'
              ].join(' ')}>
                {step.label}
              </span>
            </div>
            {i < STEPS.length - 1 && (
              <div className={[
                'w-8 h-px mb-4 transition-all duration-500',
                i < currentStep ? 'bg-jade-500/60' : 'bg-ink-700'
              ].join(' ')} />
            )}
          </React.Fragment>
        ))}
      </div>
    </div>
  )
}
