export type FeedType = 'top' | 'new' | 'best' | 'ask' | 'show'
export type SentimentType = 'positive' | 'negative' | 'mixed' | 'neutral'

export interface Story {
  id: number
  title: string
  url: string
  author: string
  points: number
  comment_count: number
  created_at: string
  type: string
  text: string
  is_bookmarked: boolean
  comments?: Comment[]
  ai_summary?: AISummary | null
}

export interface Comment {
  id: number
  author: string
  text: string
  created_at: string
  depth: number
  replies: Comment[]
}

export interface AISummary {
  story_id: number
  summary: string
  key_points: string[]
  sentiment: SentimentType
  comment_count_at_summary: number
  created_at: string
  updated_at: string
  cached?: boolean
}

export interface SummarizeResponse {
  status: 'processing' | 'completed' | 'failed'
  task_id?: string
  message?: string
  cached?: boolean
  id?: number
  story_id?: number
  summary?: string
  key_points?: string[]
  sentiment?: SentimentType
  comment_count_at_summary?: number
  created_at?: string
  updated_at?: string
}

export interface SummaryStatusResponse {
  status: 'processing' | 'completed' | 'failed'
  progress?: number
  cached?: boolean
  id?: number
  story_id?: number
  summary?: string
  key_points?: string[]
  sentiment?: SentimentType
  comment_count_at_summary?: number
  created_at?: string
  updated_at?: string
  error?: string
}

export interface StoriesResponse {
  count: number
  page: number
  page_size: number
  total_pages: number
  results: Story[]
}

export interface Bookmark {
  id: number
  story_id: number
  title: string
  url: string
  author: string
  points: number
  comment_count: number
  story_created_at: string
  bookmarked_at: string
}

export interface BookmarksResponse {
  count: number
  next: string | null
  previous: string | null
  results: Bookmark[]
}

export interface BookmarkPayload {
  story_id: number
  title: string
  url: string
  author: string
  points: number
  comment_count: number
  story_created_at: string
}
