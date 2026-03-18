import React, { useState } from 'react'
import type { Comment } from '../types'

interface CommentItemProps {
  comment: Comment
  depth?: number
}

const timeAgo = (dateStr: string): string => {
  const diff = Date.now() - new Date(dateStr).getTime()
  const hours = Math.floor(diff / 3600000)
  if (hours < 1) return `${Math.floor(diff / 60000)}m ago`
  if (hours < 24) return `${hours}h ago`
  return `${Math.floor(hours / 24)}d ago`
}

const CommentItem: React.FC<CommentItemProps> = ({ comment, depth = 0 }) => {
  const [collapsed, setCollapsed] = useState(false)
  const depthClass = depth > 0 ? `comment-depth-${Math.min(depth, 4)}` : ''

  if (!comment.text) return null

  return (
    <div className={`comment-thread ${depthClass} mb-2`}>
      {/* Header */}
      <div className="d-flex align-items-center gap-2 mb-1">
        <span className="comment-author">
          <i className="bi bi-person-fill me-1" />
          {comment.author}
        </span>
        <span className="comment-time">{timeAgo(comment.created_at)}</span>
        {comment.replies?.length > 0 && (
          <button
            className="btn btn-link p-0 comment-time"
            style={{ fontSize: 11 }}
            onClick={() => setCollapsed(!collapsed)}
          >
            [{collapsed ? `+${comment.replies.length}` : '−'}]
          </button>
        )}
      </div>

      {/* Text */}
      {!collapsed && (
        <>
          <div
            className="comment-text"
            dangerouslySetInnerHTML={{ __html: comment.text }}
          />

          {/* Nested replies */}
          {comment.replies?.length > 0 && (
            <div className="mt-2">
              {comment.replies.map((reply) => (
                <CommentItem key={reply.id} comment={reply} depth={depth + 1} />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  )
}

interface CommentTreeProps {
  comments: Comment[]
}

const CommentTree: React.FC<CommentTreeProps> = ({ comments }) => {
  if (!comments || comments.length === 0) {
    return (
      <div className="empty-state text-center py-4">
        <i className="bi bi-chat-dots" style={{ fontSize: 32, color: '#ddd' }} />
        <p className="mt-2">No comments yet</p>
      </div>
    )
  }

  return (
    <div>
      {comments.map((comment) => (
        <CommentItem key={comment.id} comment={comment} depth={0} />
      ))}
    </div>
  )
}

export default CommentTree
