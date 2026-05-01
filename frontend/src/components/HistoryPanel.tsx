import React, { useEffect, useState } from 'react'
import { fetchHistory } from '../utils/api'
import type { HistoryItem } from '../types'

function getScoreColor(score: number): string {
  if (score >= 75) return 'text-jade-400'
  if (score >= 50) return 'text-amber-400'
  return 'text-rose-400'
}

export default function HistoryPanel() {
  const [items, setItems] = useState<HistoryItem[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchHistory()
      .then(setItems)
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div className="glass-card p-5">
        <h3 className="text-sm font-semibold text-ink-200 mb-4">History</h3>
        <div className="space-y-2">
          {[1, 2, 3].map(i => (
            <div key={i} className="h-14 rounded-xl bg-ink-800/50 animate-pulse" />
          ))}
        </div>
      </div>
    )
  }

  if (items.length === 0) {
    return (
      <div className="glass-card p-5">
        <h3 className="text-sm font-semibold text-ink-200 mb-3">History</h3>
        <p className="text-sm text-ink-500 text-center py-6">No analyses yet</p>
      </div>
    )
  }

  return (
    <div className="glass-card p-5">
      <h3 className="text-sm font-semibold text-ink-200 mb-4">Recent Analyses</h3>
      <div className="space-y-2">
        {items.map(item => (
          <div
            key={item.id}
            className="flex items-center justify-between p-3 rounded-xl bg-ink-800/40 border border-white/[0.05] hover:border-white/10 transition-colors"
          >
            <div className="min-w-0">
              <p className="text-sm font-medium text-ink-200 truncate">
                {item.candidate_name || 'Anonymous'}
              </p>
              <p className="text-xs text-ink-500 mt-0.5">
                {new Date(item.timestamp).toLocaleDateString('en-US', {
                  month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
                })}
              </p>
            </div>
            <div className="text-right flex-shrink-0 ml-3">
              <p className={`text-lg font-bold font-mono ${getScoreColor(item.overall_score)}`}>
                {item.overall_score.toFixed(0)}
              </p>
              <p className="text-[10px] text-ink-500">/ 100</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
