import React from 'react'
import type { AnalysisResult } from '../types'
import ScoreRing from '../components/ScoreRing'
import SkillsPanel from '../components/SkillsPanel'
import FeedbackPanel from '../components/FeedbackPanel'
import ScoreBreakdown from '../components/ScoreBreakdown'
import AtsIssuesPanel from '../components/AtsIssuesPanel'

interface ResultsDashboardProps {
  result: AnalysisResult
  onReset: () => void
}

export default function ResultsDashboard({ result, onReset }: ResultsDashboardProps) {
  return (
    <div className="min-h-screen py-8 px-4 animate-fade-in">
      <div className="max-w-7xl mx-auto">

        {/* ── Header ── */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <div className="w-2 h-2 rounded-full bg-jade-400 animate-pulse" />
              <span className="text-xs font-medium text-jade-400 uppercase tracking-wider">Analysis Complete</span>
            </div>
            <h1 className="text-2xl font-bold text-ink-100">
              {result.candidate_name ? `${result.candidate_name}'s Results` : 'Resume Analysis'}
            </h1>
            <p className="text-sm text-ink-400 mt-1">
              {new Date(result.timestamp).toLocaleString('en-US', {
                dateStyle: 'medium', timeStyle: 'short'
              })}
            </p>
          </div>
          <button onClick={onReset} className="btn-ghost">
            <span>←</span>
            New Analysis
          </button>
        </div>

        {/* ── Hero scores ── */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="col-span-2 md:col-span-1 glass-card p-6 flex flex-col items-center justify-center animate-slide-up">
            <ScoreRing
              score={result.overall_score}
              size={160}
              label="Overall Match"
              sublabel="Weighted composite"
            />
          </div>
          <div className="glass-card p-6 flex flex-col items-center justify-center animate-slide-up animate-delay-100">
            <ScoreRing
              score={result.ats_score}
              size={120}
              label="ATS Score"
              sublabel="Applicant Tracking"
            />
          </div>
          <div className="glass-card p-6 flex flex-col items-center justify-center animate-slide-up animate-delay-200">
            <ScoreRing
              score={result.skill_match_score}
              size={120}
              label="Skill Match"
              sublabel={`${result.matched_skills.length}/${result.matched_skills.length + result.missing_skills.length} skills`}
            />
          </div>
          <div className="glass-card p-6 flex flex-col items-center justify-center animate-slide-up animate-delay-300">
            <ScoreRing
              score={result.keyword_coverage}
              size={120}
              label="Keyword Coverage"
              sublabel="JD terms in resume"
            />
          </div>
        </div>

        {/* ── Quick stats row ── */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
          {[
            { label: 'Skills Matched',    value: result.matched_skills.length, color: 'text-jade-400' },
            { label: 'Skills Missing',    value: result.missing_skills.length, color: 'text-rose-400' },
            { label: 'Bonus Skills',      value: result.bonus_skills.length,   color: 'text-amber-400' },
            { label: 'Sections Detected', value: Object.keys(result.detected_sections).length, color: 'text-ink-200' },
          ].map((stat, i) => (
            <div key={i} className="glass-card px-5 py-4 animate-slide-up" style={{ animationDelay: `${i * 50}ms` }}>
              <p className={`text-3xl font-bold font-mono ${stat.color}`}>{stat.value}</p>
              <p className="text-xs text-ink-500 mt-1">{stat.label}</p>
            </div>
          ))}
        </div>

        {/* ── Main grid ── */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Left column */}
          <div className="lg:col-span-1 space-y-4">
            <div className="animate-slide-up animate-delay-200">
              <ScoreBreakdown
                sectionScores={result.section_scores}
                overallScore={result.overall_score}
                atsScore={result.ats_score}
              />
            </div>
            <div className="animate-slide-up animate-delay-300">
              <AtsIssuesPanel issues={result.ats_issues} atsScore={result.ats_score} />
            </div>
          </div>

          {/* Middle column */}
          <div className="lg:col-span-1 animate-slide-up animate-delay-100">
            <SkillsPanel
              matched={result.matched_skills}
              missing={result.missing_skills}
              bonus={result.bonus_skills}
            />
          </div>

          {/* Right column */}
          <div className="lg:col-span-1 animate-slide-up animate-delay-200">
            <FeedbackPanel
              items={result.feedback}
              summary={result.executive_summary}
            />
          </div>
        </div>

        {/* ── Detected sections ── */}
        {Object.keys(result.detected_sections).length > 0 && (
          <div className="mt-4 glass-card p-5 animate-slide-up animate-delay-400">
            <h3 className="text-sm font-semibold text-ink-200 mb-3">Detected Resume Sections</h3>
            <div className="flex flex-wrap gap-2">
              {Object.keys(result.detected_sections).map(section => (
                <span
                  key={section}
                  className="px-3 py-1 rounded-full text-xs font-medium bg-ink-700/60 text-ink-300 border border-white/[0.06] capitalize"
                >
                  {section}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* ── Semantic similarity detail ── */}
        <div className="mt-4 grid grid-cols-2 md:grid-cols-3 gap-3 animate-slide-up animate-delay-500">
          {[
            { label: 'TF-IDF Similarity',    value: `${(result.tfidf_similarity * 100).toFixed(1)}%` },
            { label: 'Semantic Similarity',  value: `${(result.semantic_similarity * 100).toFixed(1)}%` },
            { label: 'Analysis ID',          value: result.id.slice(0, 8) + '...' },
          ].map((item, i) => (
            <div key={i} className="glass-card px-4 py-3">
              <p className="text-xs text-ink-500">{item.label}</p>
              <p className="text-sm font-mono font-semibold text-ink-200 mt-0.5">{item.value}</p>
            </div>
          ))}
        </div>

      </div>
    </div>
  )
}
