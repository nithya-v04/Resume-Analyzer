import React from 'react'
import clsx from 'clsx'

interface AtsIssuesPanelProps {
  issues: string[]
  atsScore: number
}

export default function AtsIssuesPanel({ issues, atsScore }: AtsIssuesPanelProps) {
  const color = atsScore >= 75 ? 'jade' : atsScore >= 50 ? 'amber' : 'rose'
  const label = atsScore >= 75 ? 'ATS Friendly' : atsScore >= 50 ? 'Needs Work' : 'ATS Risky'

  const colorMap = {
    jade:  { badge: 'bg-jade-500/15 text-jade-300 border-jade-500/30', icon: '✓' },
    amber: { badge: 'bg-amber-500/15 text-amber-300 border-amber-500/30', icon: '⚠' },
    rose:  { badge: 'bg-rose-500/15 text-rose-300 border-rose-500/30', icon: '✕' },
  }

  const styles = colorMap[color]

  return (
    <div className="glass-card p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-ink-200">ATS Compatibility</h3>
        <span className={clsx('text-xs font-medium px-2 py-0.5 rounded-full border', styles.badge)}>
          {styles.icon} {label}
        </span>
      </div>

      {issues.length === 0 ? (
        <div className="flex items-center gap-2 text-jade-400 text-sm">
          <span className="text-lg">✓</span>
          <span>No ATS issues detected — your resume is well-structured.</span>
        </div>
      ) : (
        <ul className="space-y-2">
          {issues.map((issue, i) => (
            <li key={i} className="flex items-start gap-2.5">
              <span className="mt-0.5 flex-shrink-0 w-4 h-4 rounded-full bg-rose-500/20 flex items-center justify-center">
                <span className="text-rose-400 text-[10px] font-bold">!</span>
              </span>
              <span className="text-sm text-ink-300 leading-relaxed">{issue}</span>
            </li>
          ))}
        </ul>
      )}

      {issues.length > 0 && (
        <p className="mt-4 text-xs text-ink-500 border-t border-white/[0.06] pt-3">
          Fix these issues to improve your chance of passing automated screening systems.
        </p>
      )}
    </div>
  )
}
