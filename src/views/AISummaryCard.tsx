import React from 'react'
import type { AISummary, SentimentType } from '../types'

interface AISummaryCardProps {
  summary: AISummary
}

const sentimentConfig: Record<SentimentType, { color: string; icon: string; label: string }> = {
  positive: { color: 'success', icon: 'bi-emoji-smile-fill', label: 'Positive' },
  negative: { color: 'danger', icon: 'bi-emoji-frown-fill', label: 'Negative' },
  mixed: { color: 'warning', icon: 'bi-emoji-neutral-fill', label: 'Mixed' },
  neutral: { color: 'secondary', icon: 'bi-emoji-expressionless-fill', label: 'Neutral' },
}

const AISummaryCard: React.FC<AISummaryCardProps> = ({ summary }) => {
  const sentiment = sentimentConfig[summary.sentiment] || sentimentConfig.neutral

  return (
    <div className="ai-summary-card p-3 mb-3">
      {/* Header */}
      <div className="d-flex align-items-center justify-content-between mb-2">
        <div className="d-flex align-items-center gap-2">
          <span style={{ fontSize: 18 }}>🤖</span>
          <strong style={{ fontSize: 14, color: '#ff6600' }}>AI Discussion Summary</strong>
          {summary.cached && (
            <span className="badge bg-light text-muted" style={{ fontSize: 10 }}>
              cached
            </span>
          )}
        </div>
        <span className={`sentiment-badge bg-${sentiment.color} bg-opacity-10 text-${sentiment.color}`}>
          <i className={`bi ${sentiment.icon} me-1`} />
          {sentiment.label}
        </span>
      </div>

      {/* Summary */}
      <p style={{ fontSize: 13, lineHeight: 1.6, color: '#333', marginBottom: 12 }}>
        {summary.summary}
      </p>

      {/* Key Points */}
      {summary.key_points?.length > 0 && (
        <>
          <div style={{ fontSize: 12, fontWeight: 600, color: '#828282', marginBottom: 6 }}>
            KEY POINTS
          </div>
          {summary.key_points.map((point, i) => (
            <div key={i} className="key-point-item">
              <i className="bi bi-arrow-right me-2" style={{ color: '#ff6600' }} />
              {point}
            </div>
          ))}
        </>
      )}

      <div className="mt-2" style={{ fontSize: 11, color: '#828282' }}>
        Based on {summary.comment_count_at_summary} comments ·{' '}
        {new Date(summary.created_at).toLocaleDateString()}
      </div>
    </div>
  )
}

export default AISummaryCard
