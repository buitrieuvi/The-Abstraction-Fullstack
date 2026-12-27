import { useState } from 'react'
import { useInfiniteQuery, useMutation, useQueryClient, type InfiniteData } from '@tanstack/react-query'
import { useAuth } from '@/features/auth/context'
import { feedService } from '../services/feedService'
import { FEED_KEY, type FeedPost } from '../types'

function readLiked(key: string): string[] {
  try {
    return JSON.parse(localStorage.getItem(key) ?? '[]') as string[]
  } catch {
    return []
  }
}

export function useFeed() {
  const { userId, token } = useAuth()
  const client = useQueryClient()
  const queryKey = [...FEED_KEY, userId]
  const storageKey = `abstraction-liked-posts-${userId}`
  const [likedIds, setLikedIds] = useState(() => readLiked(storageKey))
  const saveLiked = (ids: string[]) => {
    setLikedIds(ids)
    try {
      localStorage.setItem(storageKey, JSON.stringify(ids))
    } catch {
      /* Tùy chọn này không bắt buộc. */
    }
  }
  const feed = useInfiniteQuery({
    queryKey,
    initialPageParam: 1,
    queryFn: ({ pageParam }) => feedService.getFeed(token, pageParam),
    getNextPageParam: (last, pages) => (last.length === 20 ? pages.length + 1 : undefined),
  })
  const publish = useMutation({
    mutationFn: ({ text, title, files }: { text: string; title: string; files: File[] }) => feedService.createPost(token, text, title, files),
    onSuccess: () => void client.invalidateQueries({ queryKey }),
  })
  const toggleLike = useMutation({
    mutationFn: ({ postId, liked }: { postId: string; liked: boolean }) => feedService.setLike(token, postId, !liked),
    onMutate: async ({ postId, liked }) => {
      await client.cancelQueries({ queryKey })
      const previous = client.getQueryData<InfiniteData<FeedPost[]>>(queryKey)
      client.setQueryData<InfiniteData<FeedPost[]>>(queryKey, (current) =>
        current && {
          ...current,
          pages: current.pages.map((page) =>
            page.map((post) =>
              post.id === postId ? { ...post, likeCount: Math.max(0, post.likeCount + (liked ? -1 : 1)) } : post,
            ),
          ),
        },
      )
      saveLiked(liked ? likedIds.filter((id) => id !== postId) : [...likedIds, postId])
      return { previous, previousLiked: likedIds }
    },
    onError: (_error, _variables, context) => {
      if (!context) return
      client.setQueryData(queryKey, context.previous)
      saveLiked(context.previousLiked)
    },
  })
  return { feed, publish, toggleLike, likedIds, posts: feed.data?.pages.flat() ?? [] }
}
