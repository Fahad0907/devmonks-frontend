import axios from 'axios'
import type {
  StoriesResponse,
  Story,
  AISummary,
  Bookmark,
  BookmarksResponse,
  BookmarkPayload,
  FeedType,
  SummarizeResponse,
  SummaryStatusResponse,
} from '../../types'

const api = axios.create({
  baseURL: 'http://127.0.0.1:8000/api/',
  headers: { 'Content-Type': 'application/json' },
})

// ─── STORIES ──────────────────────────────────────────────

export const fetchStories = async (
  feed: FeedType = 'top',
  page: number = 1
): Promise<StoriesResponse> => {
  const { data } = await api.get('/stories/', {
    params: { feed, page, page_size: 30 },
  })
  return data
}

export const fetchStory = async (storyId: number): Promise<Story> => {
  const { data } = await api.get(`/stories/${storyId}/`)
  return data
}

// ─── AI SUMMARY ───────────────────────────────────────────

export const summarizeStory = async (
  storyId: number,
  commentCount: number,
  title: string
): Promise<SummarizeResponse> => {
  const { data } = await api.post(`/stories/${storyId}/summarize/`, {
    comment_count: commentCount,
    title: title,
  })
  return data
}

export const getSummaryStatus = async (
  storyId: number,
  taskId: string
): Promise<SummaryStatusResponse> => {
  const { data } = await api.get(`/stories/${storyId}/summary-status/`, {
    params: { task_id: taskId },
  })
  return data
}

// ─── BOOKMARKS ────────────────────────────────────────────

export const fetchBookmarks = async (
  search: string = '',
  page: number = 1
): Promise<BookmarksResponse> => {
  const { data } = await api.get('/bookmarks/', {
    params: { search, page },
  })
  return data
}

export const addBookmark = async (
  payload: BookmarkPayload
): Promise<Bookmark> => {
  const { data } = await api.post('/bookmarks/create/', payload)
  return data
}

export const removeBookmark = async (storyId: number): Promise<void> => {
  await api.delete(`/bookmarks/${storyId}/`)
}

export const checkBookmark = async (
  storyId: number
): Promise<{ story_id: number; is_bookmarked: boolean }> => {
  const { data } = await api.get(`/bookmarks/${storyId}/check/`)
  return data
}
