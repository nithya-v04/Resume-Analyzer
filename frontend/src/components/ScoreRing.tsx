import React from 'react'

interface ScoreRingProps {
  score: number
  size?: number
  label?: string
  sublabel?: string
  colorClass?: string
}

function getScoreColor(score: number): string {
  if (score >= 75) return 'rgb(16,185,129)'   // jade
  if (score >= 50) return 'rgb(251,191,36)'   // amber
  return 'rgb(251,113,133)'                    // rose
}

function getScoreLabel(score: number): string {
  if (score >= 80) return 'Excellent'
  if (score >= 65) return 'Good'
  if (score >= 50) return 'Fair'
  if (score >= 35) return 'Weak'
  return 'Poor'
}

export default function ScoreRing({
  score,
  size = 160,
  label,
  sublabel,
  colorClass,
}: ScoreRingProps) {
  const r = (size / 2) - 10
  const circumference = 2 * Math.PI * r
  const color = getScoreColor(score)

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative" style={{ width: size, height: size }}>
        {/* Glow */}
        <div
          className="absolute inset-0 rounded-full opacity-20 blur-xl"
          style={{ background: color }}
        />
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          className="score-ring"
        >
          {/* Track */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke="rgba(255,255,255,0.06)"
            strokeWidth="8"
          />
          {/* Progress */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke={color}
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={circumference * (1 - score / 100)}
            transform={`rotate(-90 ${size / 2} ${size / 2})`}
            className="transition-all duration-1000 ease-out"
          />
        </svg>

        {/* Center text */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span
            className="text-4xl font-bold font-mono tabular-nums"
            style={{ color }}
          >
            {Math.round(score)}
          </span>
          <span className="text-xs text-ink-400 font-medium mt-0.5">
            {getScoreLabel(score)}
          </span>
        </div>
      </div>

      {label && (
        <div className="text-center">
          <p className="text-sm font-semibold text-ink-200">{label}</p>
          {sublabel && <p className="text-xs text-ink-500 mt-0.5">{sublabel}</p>}
        </div>
      )}
    </div>
  )
}
