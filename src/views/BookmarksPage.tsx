import React, { useState } from 'react'
import { useBookmarks, useRemoveBookmark } from '../utils/hooks'
import type { Bookmark } from '../types'

const timeAgo = (dateStr: string): string => {
  const diff = Date.now() - new Date(dateStr).getTime()
  const hours = Math.floor(diff / 3600000)
  if (hours < 1) return `${Math.floor(diff / 60000)}m ago`
  if (hours < 24) return `${hours}h ago`
  return `${Math.floor(hours / 24)}d ago`
}

interface BookmarkCardProps {
  bookmark: Bookmark
  onDelete: (bookmark: Bookmark) => void
}

const BookmarkCard: React.FC<BookmarkCardProps> = ({ bookmark, onDelete }) => {
  const domain = bookmark.url
    ? (() => {
        try { return new URL(bookmark.url).hostname.replace('www.', '') }
        catch { return null }
      })()
    : null

  return (
    <div className="story-card p-3 mb-2">
      <div className="d-flex align-items-start gap-2">
        <div className="flex-grow-1">
          <div className="story-title mb-1">
            <a
              href={bookmark.url || `https://news.ycombinator.com/item?id=${bookmark.story_id}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              {bookmark.title}
            </a>
            {domain && (
              <span className="text-muted ms-2" style={{ fontSize: 11 }}>({domain})</span>
            )}
          </div>
          <div className="story-meta d-flex gap-3 flex-wrap">
            <span className="points-badge">{bookmark.points} pts</span>
            <span>by <strong>{bookmark.author}</strong></span>
            <span><i className="bi bi-chat me-1" />{bookmark.comment_count}</span>
            <span>saved {timeAgo(bookmark.bookmarked_at)}</span>
          </div>
        </div>
        <button
          className="btn btn-link p-0 text-danger"
          onClick={() => onDelete(bookmark)}
          title="Remove bookmark"
        >
          <i className="bi bi-trash" />
        </button>
      </div>
    </div>
  )
}

const BookmarksPage: React.FC = () => {
  const [search, setSearch] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [page, setPage] = useState(1)
  const [bookmarkToDelete, setBookmarkToDelete] = useState<Bookmark | null>(null)
  
  const removeBookmark = useRemoveBookmark()

  // Simple debounce
  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearch(e.target.value)
    setPage(1)
    clearTimeout((window as any)._searchTimer)
    ;(window as any)._searchTimer = setTimeout(() => {
      setDebouncedSearch(e.target.value)
    }, 400)
  }

  const handleDeleteClick = (bookmark: Bookmark) => {
    setBookmarkToDelete(bookmark)
  }

  const confirmDelete = async () => {
    if (bookmarkToDelete) {
      await removeBookmark.mutateAsync(bookmarkToDelete.story_id)
      setBookmarkToDelete(null)
    }
  }

  const cancelDelete = () => {
    setBookmarkToDelete(null)
  }

  const { data, isLoading } = useBookmarks(debouncedSearch, page)

  return (
    <div>
      {/* Search bar */}
      <div className="mb-3">
        <div className="input-group">
          <span className="input-group-text bg-white border-end-0">
            <i className="bi bi-search text-muted" />
          </span>
          <input
            type="text"
            className="form-control border-start-0 ps-0"
            placeholder="Search bookmarks..."
            value={search}
            onChange={handleSearch}
            style={{ fontSize: 13 }}
          />
          {search && (
            <button
              className="btn btn-outline-secondary"
              onClick={() => { setSearch(''); setDebouncedSearch(''); }}
            >
              <i className="bi bi-x" />
            </button>
          )}
        </div>
      </div>

      {/* Loading */}
      {isLoading && (
        <div className="text-center py-5">
          <div className="spinner-border spinner-hn" />
        </div>
      )}

      {/* Empty state */}
      {!isLoading && data?.results.length === 0 && (
        <div className="empty-state text-center py-5">
          <i className="bi bi-bookmark" style={{ fontSize: 48, color: '#ddd' }} />
          <p className="mt-3">
            {debouncedSearch ? `No bookmarks found for "${debouncedSearch}"` : 'No bookmarks yet'}
          </p>
          <p style={{ fontSize: 12 }}>
            Click the 📄 icon on any story to bookmark it
          </p>
        </div>
      )}

      {/* Bookmark list */}
      {data?.results.map((bookmark) => (
        <BookmarkCard key={bookmark.id} bookmark={bookmark} onDelete={handleDeleteClick} />
      ))}

      {/* Pagination */}
      {data && data.count > 20 && (
        <div className="d-flex justify-content-center align-items-center gap-2 mt-3">
          <button
            className="btn btn-outline-secondary btn-sm"
            disabled={!data.previous}
            onClick={() => setPage((p) => p - 1)}
          >
            <i className="bi bi-chevron-left" /> Prev
          </button>
          <span className="text-muted" style={{ fontSize: 13 }}>
            {data.count} total
          </span>
          <button
            className="btn btn-outline-secondary btn-sm"
            disabled={!data.next}
            onClick={() => setPage((p) => p + 1)}
          >
            Next <i className="bi bi-chevron-right" />
          </button>
        </div>
      )}

      {/* Confirmation Modal */}
      {bookmarkToDelete && (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Remove Bookmark</h5>
                <button 
                  type="button" 
                  className="btn-close" 
                  onClick={cancelDelete}
                  disabled={removeBookmark.isPending}
                />
              </div>
              <div className="modal-body">
                <p>Are you sure you want to remove this bookmark?</p>
                <p className="text-muted mb-0" style={{ fontSize: 14 }}>
                  <strong>{bookmarkToDelete.title}</strong>
                </p>
              </div>
              <div className="modal-footer">
                <button 
                  type="button" 
                  className="btn btn-secondary" 
                  onClick={cancelDelete}
                  disabled={removeBookmark.isPending}
                >
                  Cancel
                </button>
                <button 
                  type="button" 
                  className="btn btn-danger" 
                  onClick={confirmDelete}
                  disabled={removeBookmark.isPending}
                >
                  {removeBookmark.isPending ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2" />
                      Removing...
                    </>
                  ) : (
                    <>
                      <i className="bi bi-trash me-2" />
                      Remove
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default BookmarksPage
