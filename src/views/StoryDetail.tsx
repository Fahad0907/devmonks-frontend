import React, { useState, useEffect } from 'react'
import { useStory, useSummarize, usePollSummaryStatus } from '../utils/hooks'
import { useQueryClient } from '@tanstack/react-query'
import CommentTree from './CommentTree'
import AISummaryCard from './AISummaryCard'
import type { Story } from '../types'

interface StoryDetailProps {
  story: Story
  onBack: () => void
}

const StoryDetail: React.FC<StoryDetailProps> = ({ story: initialStory, onBack }) => {
  const { data: story, isLoading } = useStory(initialStory.id)
  const summarize = useSummarize(initialStory.id, initialStory.title)
  const queryClient = useQueryClient()
  
  const [taskId, setTaskId] = useState<string | null>(null)
  const [summaryStatus, setSummaryStatus] = useState<'idle' | 'processing' | 'completed' | 'failed'>('idle')
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  // Poll for summary status when taskId is available
  const { data: statusData } = usePollSummaryStatus(initialStory.id, taskId)

  const currentStory = story || initialStory
  const hasSummary = !!currentStory.ai_summary

  useEffect(() => {
    if (statusData) {
      if (statusData.status === 'completed') {
        setSummaryStatus('completed')
        setTaskId(null)
        // Update story cache with completed summary
        queryClient.setQueryData(['story', initialStory.id], (old: any) => {
          if (!old) return old
          return {
            ...old,
            ai_summary: {
              story_id: statusData.story_id,
              summary: statusData.summary,
              key_points: statusData.key_points,
              sentiment: statusData.sentiment,
              comment_count_at_summary: statusData.comment_count_at_summary,
              created_at: statusData.created_at,
              updated_at: statusData.updated_at,
              cached: statusData.cached,
            },
          }
        })
      } else if (statusData.status === 'failed') {
        setSummaryStatus('failed')
        setErrorMessage(statusData.error || 'Failed to generate summary')
        setTaskId(null)
      }
    }
  }, [statusData, initialStory.id, queryClient])

  const handleSummarize = async () => {
    setErrorMessage(null)
    setSummaryStatus('processing')
    
    try {
      const response = await summarize.mutateAsync({ 
        commentCount: currentStory.comment_count 
      })
      
      if (response.status === 'completed') {
        // Already completed (cached)
        setSummaryStatus('completed')
      } else if (response.status === 'processing') {
        // Start polling
        setTaskId(response.task_id || null)
      } else if (response.status === 'failed') {
        setSummaryStatus('failed')
        setErrorMessage('Failed to start summarization')
      }
    } catch (error: any) {
      setSummaryStatus('failed')
      setErrorMessage(error?.response?.data?.error || 'Failed to generate summary')
    }
  }

  return (
    <div>
      {/* Back button */}
      <button className="btn btn-link p-0 mb-3" onClick={onBack}>
        <i className="bi bi-arrow-left me-1" />
        Back to feed
      </button>

      {/* Story header */}
      <div className="story-card p-3 mb-3">
        <h5 className="mb-1">
          <a
            href={currentStory.url}
            target="_blank"
            rel="noopener noreferrer"
            style={{ color: '#000', textDecoration: 'none' }}
          >
            {currentStory.title}
          </a>
        </h5>
        <div className="story-meta d-flex gap-3">
          <span><span className="points-badge">{currentStory.points} pts</span></span>
          <span>by <strong>{currentStory.author}</strong></span>
          <span><i className="bi bi-chat me-1" />{currentStory.comment_count} comments</span>
        </div>

        {/* Story text (Ask HN) */}
        {currentStory.text && (
          <div
            className="mt-2 p-2 bg-light rounded"
            style={{ fontSize: 13 }}
            dangerouslySetInnerHTML={{ __html: currentStory.text }}
          />
        )}
      </div>

      {/* AI Summary section */}
      {hasSummary && currentStory.ai_summary ? (
        <AISummaryCard summary={currentStory.ai_summary} />
      ) : (
        <div className="mb-3">
          <button
            className="btn btn-warning w-100"
            onClick={handleSummarize}
            disabled={summaryStatus === 'processing' || currentStory.comment_count === 0}
            style={{ background: '#ff6600', border: 'none', color: 'white', fontWeight: 600 }}
          >
            {summaryStatus === 'processing' ? (
              <>
                <span className="spinner-border spinner-border-sm me-2" />
                Analyzing discussion... (this may take up to 60s)
              </>
            ) : (
              <>
                <span className="me-2">🤖</span>
                Summarize Discussion with AI
              </>
            )}
          </button>
          
          {summaryStatus === 'processing' && (
            <div className="alert alert-info mt-2 py-2" style={{ fontSize: 13 }}>
              <i className="bi bi-info-circle me-1" />
              AI is analyzing {currentStory.comment_count} comments. This will complete shortly...
            </div>
          )}
          
          {summaryStatus === 'failed' && (
            <div className="alert alert-danger mt-2 py-2" style={{ fontSize: 13 }}>
              <i className="bi bi-exclamation-triangle me-1" />
              {errorMessage || 'Failed to generate summary'}
              <button 
                className="btn btn-sm btn-outline-danger ms-2"
                onClick={handleSummarize}
              >
                Retry
              </button>
            </div>
          )}
          
          {currentStory.comment_count === 0 && (
            <p className="text-muted text-center mt-2" style={{ fontSize: 12 }}>
              No comments to summarize yet
            </p>
          )}
        </div>
      )}

      {/* Comments */}
      <div className="story-card p-3">
        <h6 className="mb-3">
          <i className="bi bi-chat-dots me-2" style={{ color: '#ff6600' }} />
          Comments ({currentStory.comment_count})
        </h6>

        {isLoading ? (
          <div className="text-center py-4">
            <div className="spinner-border spinner-hn" />
            <p className="mt-2 text-muted" style={{ fontSize: 13 }}>Loading comments...</p>
          </div>
        ) : (
          <CommentTree comments={currentStory.comments || []} />
        )}
      </div>
    </div>
  )
}

export default StoryDetail
