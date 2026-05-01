import React from 'react'
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis,
  ResponsiveContainer, Tooltip,
  BarChart, Bar, XAxis, YAxis, Cell,
} from 'recharts'
import type { SectionScore } from '../types'

interface ScoreBreakdownProps {
  sectionScores: SectionScore[]
  overallScore: number
  atsScore: number
}

function getBarColor(score: number): string {
  if (score >= 75) return '#10b981'
  if (score >= 50) return '#f59e0b'
  return '#f43f5e'
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-ink-800 border border-white/10 rounded-xl px-3 py-2 shadow-xl">
        <p className="text-xs text-ink-400 mb-0.5">{label}</p>
        <p className="text-sm font-semibold text-ink-100">{payload[0].value.toFixed(1)}/100</p>
      </div>
    )
  }
  return null
}

export default function ScoreBreakdown({ sectionScores, overallScore, atsScore }: ScoreBreakdownProps) {
  const barData = sectionScores.map(s => ({
    name: s.section.replace(' & ', '\n& '),
    score: s.score,
    weight: `${Math.round(s.weight * 100)}%`,
  }))

  const radarData = sectionScores.map(s => ({
    subject: s.section.split(' ')[0],
    score: s.score,
    fullMark: 100,
  }))

  return (
    <div className="glass-card p-5">
      <h3 className="text-sm font-semibold text-ink-200 mb-5">Score Breakdown</h3>

      {/* Bar chart */}
      <div className="mb-6">
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={barData} margin={{ top: 0, right: 0, left: -10, bottom: 40 }}>
            <XAxis
              dataKey="name"
              tick={{ fill: '#8880ab', fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              interval={0}
              angle={-20}
              textAnchor="end"
            />
            <YAxis
              domain={[0, 100]}
              tick={{ fill: '#8880ab', fontSize: 11 }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.04)' }} />
            <Bar dataKey="score" radius={[6, 6, 0, 0]}>
              {barData.map((entry, i) => (
                <Cell key={i} fill={getBarColor(entry.score)} fillOpacity={0.85} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Radar chart */}
      <div className="mb-4">
        <p className="text-xs text-ink-500 mb-3 text-center">Dimension overview</p>
        <ResponsiveContainer width="100%" height={200}>
          <RadarChart data={radarData}>
            <PolarGrid stroke="rgba(255,255,255,0.08)" />
            <PolarAngleAxis
              dataKey="subject"
              tick={{ fill: '#8880ab', fontSize: 11 }}
            />
            <Radar
              name="Score"
              dataKey="score"
              stroke="#10b981"
              fill="#10b981"
              fillOpacity={0.15}
              strokeWidth={2}
            />
          </RadarChart>
        </ResponsiveContainer>
      </div>

      {/* ATS vs Overall comparison */}
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-xl bg-ink-800/50 p-3 text-center">
          <p className="text-xs text-ink-500 mb-1">Overall Match</p>
          <p className="text-2xl font-bold font-mono" style={{ color: getBarColor(overallScore) }}>
            {overallScore.toFixed(0)}
          </p>
          <p className="text-xs text-ink-500">/100</p>
        </div>
        <div className="rounded-xl bg-ink-800/50 p-3 text-center">
          <p className="text-xs text-ink-500 mb-1">ATS Score</p>
          <p className="text-2xl font-bold font-mono" style={{ color: getBarColor(atsScore) }}>
            {atsScore.toFixed(0)}
          </p>
          <p className="text-xs text-ink-500">/100</p>
        </div>
      </div>
    </div>
  )
}
