import { socialRequest } from '@/lib/api'
import type { ChatMessage, FeedFriend } from '../types'

const enc = encodeURIComponent

export const friendService = {
  list: (token: string) => socialRequest<FeedFriend[]>('/social/friends', token),
  requests: (token: string) => socialRequest<FeedFriend[]>('/social/friends/requests', token),
  search: (token: string, q: string) => socialRequest<FeedFriend[]>(`/social/friends/search?q=${enc(q)}`, token),
  sendRequest: (token: string, id: string) => socialRequest<void>(`/social/friends/${enc(id)}/requests`, token, { method: 'POST' }),
  accept: (token: string, id: string) => socialRequest<void>(`/social/friends/requests/${enc(id)}/accept`, token, { method: 'POST' }),
  messages: (token: string, id: string) => socialRequest<ChatMessage[]>(`/social/chats/${enc(id)}/messages`, token),
  send: (token: string, id: string, content: string) =>
    socialRequest<ChatMessage>(`/social/chats/${enc(id)}/messages`, token, { method: 'POST', body: JSON.stringify({ content }) }),
}
