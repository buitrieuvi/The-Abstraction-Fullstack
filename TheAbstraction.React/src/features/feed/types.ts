
export type FeedPost = { id: string; authorId: string; content: string; title: string; createdDate: string; likeCount: number; commentCount: number; imageIds: string[]; isLikedByMe?: boolean }

export type FeedComment = { id: string; postId: string; authorId: string; content: string; createdDate: string }

export const FEED_KEY = ['social', 'timeline']
