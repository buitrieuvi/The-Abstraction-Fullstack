
export type FeedFriend = { userId: string; userName: string; fullName: string; status: string; createdDate: string }

export type ChatMessage = { id: string; senderId: string; recipientId: string; content: string; createdDate: string }

export const FRIENDS_KEY = ['social', 'friends']
