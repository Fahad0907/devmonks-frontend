import {
  useQuery,
  useMutation,
  useQueryClient,
  keepPreviousData,
} from '@tanstack/react-query'
import {
  fetchStories,
  fetchStory,
  summarizeStory,
  getSummaryStatus,
  fetchBookmarks,
  addBookmark,
  removeBookmark,
} from '../api'
import type { BookmarkPayload, FeedType } from '../../types'

// ─── QUERY KEYS ───────────────────────────────────────────

export const queryKeys = {
  stories: (feed: FeedType, page: number) => ['stories', feed, page],
  story: (id: number) => ['story', id],
  bookmarks: (search: string, page: number) => ['bookmarks', search, page],
}

// ─── STORIES ──────────────────────────────────────────────

export const useStories = (feed: FeedType, page: number) => {
  return useQuery({
    queryKey: queryKeys.stories(feed, page),
    queryFn: () => fetchStories(feed, page),
    placeholderData: keepPreviousData, // smooth pagination
    staleTime: 1000 * 60 * 2, // 2 minutes
  })
}

export const useStory = (storyId: number | null) => {
  return useQuery({
    queryKey: queryKeys.story(storyId!),
    queryFn: () => fetchStory(storyId!),
    enabled: storyId !== null,
    staleTime: 1000 * 60 * 5,
  })
}

// ─── AI SUMMARY ───────────────────────────────────────────

export const useSummarize = (storyId: number, title: string) => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ commentCount }: { commentCount: number }) =>
      summarizeStory(storyId, commentCount, title),
    onSuccess: (data) => {
      // If cached or immediately completed, update the story cache
      if (data.status === 'completed' && data.summary) {
        queryClient.setQueryData(queryKeys.story(storyId), (old: any) => {
          if (!old) return old
          return {
            ...old,
            ai_summary: {
              story_id: data.story_id,
              summary: data.summary,
              key_points: data.key_points,
              sentiment: data.sentiment,
              comment_count_at_summary: data.comment_count_at_summary,
              created_at: data.created_at,
              updated_at: data.updated_at,
              cached: data.cached,
            },
          }
        })
      }
    },
  })
}

export const usePollSummaryStatus = (storyId: number, taskId: string | null) => {
  return useQuery({
    queryKey: ['summaryStatus', storyId, taskId],
    queryFn: () => getSummaryStatus(storyId, taskId!),
    enabled: !!taskId,
    refetchInterval: (query) => {
      // Stop polling if completed or failed
      const data = query.state.data
      if (data?.status === 'completed' || data?.status === 'failed') {
        return false
      }
      return 3000 // Poll every 3 seconds
    },
    retry: false,
  })
}

// ─── BOOKMARKS ────────────────────────────────────────────

export const useBookmarks = (search: string, page: number) => {
  return useQuery({
    queryKey: queryKeys.bookmarks(search, page),
    queryFn: () => fetchBookmarks(search, page),
    placeholderData: keepPreviousData,
    staleTime: 1000 * 30,
  })
}

export const useAddBookmark = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: BookmarkPayload) => addBookmark(payload),
    onSuccess: () => {
      // Invalidate bookmark list
      queryClient.invalidateQueries({ queryKey: ['bookmarks'] })
    },
  })
}

export const useRemoveBookmark = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (storyId: number) => removeBookmark(storyId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bookmarks'] })
    },
  })
}
