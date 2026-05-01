import React, { useState } from 'react'
import clsx from 'clsx'
import type { FeedbackItem } from '../types'

interface FeedbackPanelProps {
  items: FeedbackItem[]
  summary: string
}

const PRIORITY_STYLES = {
  high:   { dot: 'bg-rose-400',  badge: 'bg-rose-500/15 text-rose-300 border-rose-500/30' },
  medium: { dot: 'bg-amber-400', badge: 'bg-amber-500/15 text-amber-300 border-amber-500/30' },
  low:    { dot: 'bg-jade-400',  badge: 'bg-jade-500/15 text-jade-300 border-jade-500/30' },
}

const PRIORITY_ORDER = { high: 0, medium: 1, low: 2 }

export default function FeedbackPanel({ items, summary }: FeedbackPanelProps) {
  const [expanded, setExpanded] = useState<number | null>(0)

  const sorted = [...items].sort(
    (a, b) => PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority]
  )

  return (
    <div className="glass-card p-5">
      <h3 className="text-sm font-semibold text-ink-200 mb-1">AI Recommendations</h3>

      {/* Executive summary */}
      {summary && (
        <div className="mb-4 p-3 rounded-xl bg-jade-500/8 border border-jade-500/20">
          <p className="text-sm text-ink-300 leading-relaxed">{summary}</p>
        </div>
      )}

      {/* Feedback accordion */}
      <div className="space-y-2">
        {sorted.map((item, i) => {
          const styles = PRIORITY_STYLES[item.priority]
          const isOpen = expanded === i

          return (
            <div
              key={i}
              className={clsx(
                'rounded-xl border transition-all duration-200',
                isOpen ? 'border-white/10 bg-ink-800/40' : 'border-white/[0.06] bg-ink-800/20'
              )}
            >
              <button
                className="w-full flex items-start gap-3 p-3.5 text-left"
                onClick={() => setExpanded(isOpen ? null : i)}
              >
                <span className={clsx('w-2 h-2 rounded-full mt-1.5 flex-shrink-0', styles.dot)} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className={clsx('text-[10px] font-medium px-1.5 py-0.5 rounded border', styles.badge)}>
                      {item.priority}
                    </span>
                    <span className="text-xs text-ink-400">{item.category}</span>
                  </div>
                  <p className="text-sm text-ink-200 font-medium leading-snug">
                    {item.suggestion.substring(0, 80)}{item.suggestion.length > 80 && !isOpen ? '...' : ''}
                  </p>
                </div>
                <span className={clsx(
                  'text-ink-500 transition-transform duration-200 flex-shrink-0 mt-0.5',
                  isOpen && 'rotate-180'
                )}>
                  <ChevronIcon />
                </span>
              </button>

              {isOpen && (
                <div className="px-3.5 pb-3.5 pt-0 ml-5">
                  <p className="text-sm text-ink-300 leading-relaxed mb-2">{item.suggestion}</p>
                  <p className="text-xs text-jade-400 flex items-center gap-1">
                    <ImpactIcon />
                    {item.impact}
                  </p>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

function ChevronIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <polyline points="6 9 12 15 18 9" />
    </svg>
  )
}

function ImpactIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
    </svg>
  )
}
