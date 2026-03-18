import React from 'react'
import type { Story } from '../types'
import { useAddBookmark, useRemoveBookmark } from '../utils/hooks'

interface StoryCardProps {
  story: Story
  index: number
  onSelect: (story: Story) => void
}

const timeAgo = (dateStr: string): string => {
  const diff = Date.now() - new Date(dateStr).getTime()
  const hours = Math.floor(diff / 3600000)
  if (hours < 1) return `${Math.floor(diff / 60000)}m ago`
  if (hours < 24) return `${hours}h ago`
  return `${Math.floor(hours / 24)}d ago`
}

const StoryCard: React.FC<StoryCardProps> = ({ story, index, onSelect }) => {
  const addBookmark = useAddBookmark()
  const removeBookmark = useRemoveBookmark()
  const [bookmarked, setBookmarked] = React.useState(story.is_bookmarked)

  const handleBookmark = async (e: React.MouseEvent) => {
    e.stopPropagation()
    if (bookmarked) {
      await removeBookmark.mutateAsync(story.id)
      setBookmarked(false)
    } else {
      await addBookmark.mutateAsync({
        story_id: story.id,
        title: story.title,
        url: story.url,
        author: story.author,
        points: story.points,
        comment_count: story.comment_count,
        story_created_at: story.created_at,
      })
      setBookmarked(true)
    }
  }

  const domain = story.url
    ? new URL(story.url).hostname.replace('www.', '')
    : null

  return (
    <div className="story-card p-3 mb-2 d-flex gap-3 align-items-start">
      {/* Number */}
      <span className="story-number pt-1">{index}.</span>

      {/* Content */}
      <div className="flex-grow-1">
        <div className="story-title d-flex align-items-start gap-2">
          <a
            href={story.url || `https://news.ycombinator.com/item?id=${story.id}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            {story.title}
          </a>
          {domain && (
            <span className="text-muted" style={{ fontSize: 11, whiteSpace: 'nowrap' }}>
              ({domain})
            </span>
          )}
        </div>

        <div className="story-meta mt-1 d-flex align-items-center gap-2 flex-wrap">
          <span className="points-badge">{story.points} pts</span>
          <span>by <strong>{story.author}</strong></span>
          <span>{timeAgo(story.created_at)}</span>
          <span>·</span>
          <button
            className="btn btn-link p-0 story-meta"
            style={{ fontSize: 12 }}
            onClick={() => onSelect(story)}
          >
            <i className="bi bi-chat me-1" />
            {story.comment_count} comments
          </button>
        </div>
      </div>

      {/* Actions */}
      <div className="d-flex flex-column align-items-center gap-1">
        <button
          className="bookmark-btn"
          onClick={handleBookmark}
          title={bookmarked ? 'Remove bookmark' : 'Bookmark'}
          disabled={addBookmark.isPending || removeBookmark.isPending}
        >
          {bookmarked ? '🔖' : '📄'}
        </button>
        <button
          className="btn btn-link p-0 story-meta"
          style={{ fontSize: 11 }}
          onClick={() => onSelect(story)}
          title="View comments"
        >
          <i className="bi bi-arrow-right-circle" style={{ color: '#ff6600' }} />
        </button>
      </div>
    </div>
  )
}

export default StoryCard
