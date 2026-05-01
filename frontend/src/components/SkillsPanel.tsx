import React, { useState } from 'react'
import clsx from 'clsx'

interface SkillsPanelProps {
  matched: string[]
  missing: string[]
  bonus: string[]
}

type Tab = 'matched' | 'missing' | 'bonus'

export default function SkillsPanel({ matched, missing, bonus }: SkillsPanelProps) {
  const [tab, setTab] = useState<Tab>('missing')

  const tabs: { key: Tab; label: string; count: number; color: string }[] = [
    { key: 'missing', label: 'Missing', count: missing.length, color: 'text-rose-400 border-rose-400' },
    { key: 'matched', label: 'Matched', count: matched.length, color: 'text-jade-400 border-jade-400' },
    { key: 'bonus',   label: 'Extras',  count: bonus.length,   color: 'text-amber-400 border-amber-400' },
  ]

  const items = tab === 'matched' ? matched : tab === 'missing' ? missing : bonus

  const tagStyles: Record<Tab, string> = {
    matched: 'bg-jade-500/15 text-jade-300 border border-jade-500/30',
    missing: 'bg-rose-500/15 text-rose-300 border border-rose-500/30',
    bonus:   'bg-amber-500/15 text-amber-300 border border-amber-500/30',
  }

  return (
    <div className="glass-card p-5 h-full flex flex-col">
      <h3 className="text-sm font-semibold text-ink-200 mb-4">Skills Analysis</h3>

      {/* Tabs */}
      <div className="flex gap-1 mb-4 bg-ink-800/50 rounded-lg p-1">
        {tabs.map(t => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={clsx(
              'flex-1 flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-md text-xs font-medium transition-all',
              tab === t.key
                ? 'bg-ink-700 text-ink-100 shadow-sm'
                : 'text-ink-400 hover:text-ink-200'
            )}
          >
            {t.label}
            <span className={clsx(
              'text-[10px] font-mono px-1 py-0.5 rounded',
              tab === t.key ? 'bg-white/10' : 'bg-ink-700/60'
            )}>
              {t.count}
            </span>
          </button>
        ))}
      </div>

      {/* Skills list */}
      <div className="flex-1 overflow-y-auto">
        {items.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-24 text-ink-500">
            <p className="text-sm">No skills in this category</p>
          </div>
        ) : (
          <div className="flex flex-wrap gap-1.5">
            {items.map(skill => (
              <span key={skill} className={clsx('tag-skill', tagStyles[tab])}>
                {tab === 'missing' && <span className="mr-1 opacity-60">×</span>}
                {tab === 'matched' && <span className="mr-1 opacity-60">✓</span>}
                {skill}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Summary bar */}
      <div className="mt-4 pt-4 border-t border-white/[0.06]">
        <div className="flex justify-between text-xs text-ink-500 mb-1.5">
          <span>Match rate</span>
          <span className="text-jade-400 font-medium">
            {matched.length}/{matched.length + missing.length} skills
          </span>
        </div>
        <div className="h-1.5 bg-ink-800 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-jade-600 to-jade-400 rounded-full transition-all duration-700"
            style={{
              width: `${matched.length + missing.length > 0
                ? (matched.length / (matched.length + missing.length)) * 100
                : 0}%`
            }}
          />
        </div>
      </div>
    </div>
  )
}
