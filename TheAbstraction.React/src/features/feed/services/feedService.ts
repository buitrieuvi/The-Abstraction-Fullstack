import { socialRequest } from '@/lib/api'
import type { FeedPost } from '../types'

const enc = encodeURIComponent

export const feedService = {
  getFeed: (token: string, page: number) => socialRequest<FeedPost[]>(`/social/feed?page=${page}&pageSize=20`, token),
  createPost: (token: string, content: string, title: string, images: File[]) => {
    const body = new FormData()
    body.append('content', content)
    body.append('title', title)
    images.forEach((file) => body.append('images', file))
    return socialRequest<FeedPost>('/social/posts', token, { method: 'POST', body })
  },
  setLike: (token: string, postId: string, like: boolean) =>
    socialRequest<void>(`/social/posts/${enc(postId)}/like`, token, { method: like ? 'POST' : 'DELETE' }),
}
