import React, { useState } from 'react'
import { useStories } from '../utils/hooks'
import StoryCard from './StoryCard'
import StoryDetail from './StoryDetail'
import type { FeedType, Story } from '../types'

const FEED_TABS: { key: FeedType; label: string }[] = [
  { key: 'top', label: 'Top' },
  { key: 'new', label: 'New' },
  { key: 'best', label: 'Best' },
]

const StoryFeed: React.FC = () => {
  const [feed, setFeed] = useState<FeedType>('top')
  const [page, setPage] = useState(1)
  const [selectedStory, setSelectedStory] = useState<Story | null>(null)

  const { data, isLoading, isError, isFetching } = useStories(feed, page)

  const handleFeedChange = (newFeed: FeedType) => {
    setFeed(newFeed)
    setPage(1)
    setSelectedStory(null)
  }

  if (selectedStory) {
    return (
      <StoryDetail
        story={selectedStory}
        onBack={() => setSelectedStory(null)}
      />
    )
  }

  return (
    <div>
      {/* Feed tabs */}
      <div className="d-flex gap-1 mb-3 border-bottom pb-2">
        {FEED_TABS.map((tab) => (
          <button
            key={tab.key}
            className={`btn btn-link feed-tab px-3 py-1 ${feed === tab.key ? 'active' : ''}`}
            onClick={() => handleFeedChange(tab.key)}
          >
            {tab.label}
          </button>
        ))}
        {isFetching && (
          <div className="ms-auto d-flex align-items-center">
            <div className="spinner-border spinner-border-sm spinner-hn" />
          </div>
        )}
      </div>

      {/* Loading */}
      {isLoading && (
        <div className="text-center py-5">
          <div className="spinner-border spinner-hn" />
          <p className="mt-2 text-muted">Loading stories...</p>
        </div>
      )}

      {/* Error */}
      {isError && (
        <div className="alert alert-danger">
          <i className="bi bi-exclamation-triangle me-2" />
          Failed to load stories. Is the backend running?
        </div>
      )}

      {/* Story list */}
      {data?.results?.map((story, idx) => (
        <StoryCard
          key={story.id}
          story={story}
          index={(page - 1) * 30 + idx + 1}
          onSelect={setSelectedStory}
        />
      ))}

      {/* Pagination */}
      {data && data.total_pages > 1 && (
        <div className="d-flex justify-content-center align-items-center gap-2 mt-4">
          <button
            className="btn btn-outline-secondary btn-sm"
            disabled={page === 1}
            onClick={() => setPage((p) => p - 1)}
          >
            <i className="bi bi-chevron-left" /> Prev
          </button>
          <span className="text-muted" style={{ fontSize: 13 }}>
            Page {page} of {data.total_pages}
          </span>
          <button
            className="btn btn-outline-secondary btn-sm"
            disabled={page === data.total_pages}
            onClick={() => setPage((p) => p + 1)}
          >
            Next <i className="bi bi-chevron-right" />
          </button>
        </div>
      )}
    </div>
  )
}

export default StoryFeed
