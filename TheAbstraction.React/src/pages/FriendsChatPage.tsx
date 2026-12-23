import type * as React from 'react'
import { useEffect, useState } from 'react'
import { useLocation } from 'react-router'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { FiMessageCircle, FiSend } from 'react-icons/fi'
import { HubConnectionBuilder, type HubConnection } from '@microsoft/signalr'
import { API, socialRequest } from '@/lib/api'
import { useAuth } from '@/features/auth/context'
import { FRIENDS_KEY, type ChatMessage, type FeedFriend } from '@/features/friends/types'

export function FriendsChatPage() {
  const session = useAuth()
  const client = useQueryClient()
  const location = useLocation()
  const searchTerm = new URLSearchParams(location.search).get('q')?.trim() ?? ''
  const [selected, setSelected] = useState('')
  const [text, setText] = useState('')
  const [friendId, setFriendId] = useState('')
  const friends = useQuery({ queryKey: [...FRIENDS_KEY, session.userId], queryFn: () => socialRequest<FeedFriend[]>('/social/friends', session.token) })
  const requests = useQuery({ queryKey: ['social', 'friend-requests', session.userId], queryFn: () => socialRequest<FeedFriend[]>('/social/friends/requests', session.token) })
  const searchResults = useQuery({ queryKey: ['social', 'people-search', session.userId, searchTerm], queryFn: () => socialRequest<FeedFriend[]>(`/social/friends/search?q=${encodeURIComponent(searchTerm)}`, session.token), enabled: searchTerm.length >= 2 })
  const messagesKey = ['social', 'messages', session.userId, selected]
  const messages = useQuery({ queryKey: messagesKey, queryFn: () => socialRequest<ChatMessage[]>(`/social/chats/${encodeURIComponent(selected)}/messages`, session.token), enabled: Boolean(selected) })
  const sendRequest = useMutation({ mutationFn: (id: string) => socialRequest<void>(`/social/friends/${encodeURIComponent(id)}/requests`, session.token, { method: 'POST' }), onSuccess: () => { setFriendId(''); void client.invalidateQueries({ queryKey: ['social', 'friend-requests'] }) } })
  const accept = useMutation({ mutationFn: (id: string) => socialRequest<void>(`/social/friends/requests/${encodeURIComponent(id)}/accept`, session.token, { method: 'POST' }), onSuccess: () => { void client.invalidateQueries({ queryKey: [...FRIENDS_KEY] }); void client.invalidateQueries({ queryKey: ['social', 'friend-requests'] }) } })
  const requestById = useMutation({ mutationFn: (id: string) => socialRequest<void>(`/social/friends/${encodeURIComponent(id)}/requests`, session.token, { method: 'POST' }), onSuccess: () => { void client.invalidateQueries({ queryKey: ['social', 'people-search'] }); void client.invalidateQueries({ queryKey: ['social', 'friend-requests'] }) } })

  useEffect(() => {
    if (!selected) return
    let connection: HubConnection | undefined
    let active = true
    const hubUrl = `${API.replace(/\/api\/v1$/, '')}/hubs/chat`
    connection = new HubConnectionBuilder().withUrl(hubUrl, { accessTokenFactory: () => session.token }).withAutomaticReconnect().build()
    connection.on('MessageReceived', (message: ChatMessage) => {
      if (active && [message.senderId, message.recipientId].includes(selected)) {
        client.setQueryData<ChatMessage[]>(messagesKey, (current = []) => current.some((item) => item.id === message.id) ? current : [...current, message])
      }
    })
    void connection.start().catch(() => undefined)
    return () => { active = false; void connection?.stop() }
  }, [client, selected, session.token])

  const send = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const content = text.trim()
    if (!content || !selected) return
    const connection = new HubConnectionBuilder().withUrl(`${API.replace(/\/api\/v1$/, '')}/hubs/chat`, { accessTokenFactory: () => session.token }).withAutomaticReconnect().build()
    try {
      await connection.start()
      await connection.invoke('SendMessage', selected, content)
      setText('')
    } catch {
      const sent = await socialRequest<ChatMessage>(`/social/chats/${encodeURIComponent(selected)}/messages`, session.token, { method: 'POST', body: JSON.stringify({ content }) })
      client.setQueryData<ChatMessage[]>(messagesKey, (current = []) => [...current, sent])
      setText('')
    } finally { await connection.stop() }
  }

  return <section className="friends-page">
    <div className="friends-heading"><div><span className="section-label">KẾT NỐI CỘNG ĐỒNG</span><h1 className="page-title">Bạn bè <em>& trò chuyện.</em></h1><p className="route-subtitle">Tìm những người cùng cảm hứng và giữ cuộc trò chuyện ở gần bạn.</p></div><div className="friends-online"><i/> {friends.data?.length ?? 0} BẠN BÈ</div></div>
    <div className="friends-layout">
      <aside className="friends-panel">
        {searchTerm.length >= 2 && <section className="friends-section"><div className="friends-section-heading"><h2>Kết quả tìm kiếm</h2><span>{searchResults.data?.length ?? 0}</span></div>{searchResults.isPending && <p className="friends-empty">Đang tìm…</p>}{searchResults.isError && <p className="timeline-error" role="alert">{searchResults.error.message}</p>}{searchResults.data?.length === 0 && <p className="friends-empty">Không tìm thấy người dùng phù hợp.</p>}{searchResults.data?.map((user) => <div className="person-row" key={user.userId}><div className="person-avatar">{(user.fullName || user.userName).slice(0, 1).toUpperCase()}</div><span className="person-name"><b>{user.fullName || user.userName}</b><small>@{user.userName}</small></span>{user.status === 'None' ? <button className="friend-action" onClick={() => requestById.mutate(user.userId)} disabled={requestById.isPending}>Kết bạn</button> : user.status === 'Received' ? <button className="friend-action" onClick={() => accept.mutate(user.userId)}>Chấp nhận</button> : <span className="friend-status">{user.status === 'Sent' ? 'Đã gửi' : 'Bạn bè'}</span>}</div>)}</section>}
        <form className="friend-invite" onSubmit={(event) => { event.preventDefault(); if (friendId.trim()) sendRequest.mutate(friendId.trim()) }}>
          <div><span className="section-label">LỜI MỜI NHANH</span><p>Gửi lời mời bằng ID người dùng</p></div>
          <div className="friend-invite-form"><input id="friend-id" value={friendId} onChange={(event) => setFriendId(event.target.value)} placeholder="User ID"/><button disabled={sendRequest.isPending || !friendId.trim()}>Gửi</button></div>
          {sendRequest.isError && <p className="timeline-error" role="alert">{sendRequest.error.message}</p>}
        </form>
        <section className="friends-section"><div className="friends-section-heading"><h2>Lời mời đang chờ</h2><span>{requests.data?.length ?? 0}</span></div>{requests.data?.length === 0 && <p className="friends-empty">Bạn chưa có lời mời mới.</p>}{requests.data?.map((request) => <div className="person-row" key={request.userId}><div className="person-avatar">{(request.fullName || request.userName).slice(0, 1).toUpperCase()}</div><span className="person-name"><b>{request.fullName || request.userName}</b><small>@{request.userName}</small></span><button className="friend-action" onClick={() => accept.mutate(request.userId)}>Chấp nhận</button></div>)}</section>
        <section className="friends-section friends-list"><div className="friends-section-heading"><h2>Bạn bè</h2><span>{friends.data?.length ?? 0}</span></div>{friends.data?.map((friend) => <button className={`person-row friend-select ${selected === friend.userId ? 'selected' : ''}`} key={friend.userId} onClick={() => setSelected(friend.userId)} aria-pressed={selected === friend.userId}><div className="person-avatar">{(friend.fullName || friend.userName).slice(0, 1).toUpperCase()}</div><span className="person-name"><b>{friend.fullName || friend.userName}</b><small>@{friend.userName}</small></span><FiMessageCircle/></button>)}{friends.isError && <p className="timeline-error" role="alert">{friends.error.message}</p>}{friends.data?.length === 0 && <p className="friends-empty">Kết bạn để bắt đầu trò chuyện.</p>}</section>
      </aside>
      <section className="chat-panel" aria-label="Cuộc trò chuyện">
        {selected ? <><header className="chat-header"><div className="person-avatar">{(friends.data?.find((friend) => friend.userId === selected)?.fullName || '?').slice(0, 1).toUpperCase()}</div><div><b>{friends.data?.find((friend) => friend.userId === selected)?.fullName || 'Bạn bè'}</b><small>@{friends.data?.find((friend) => friend.userId === selected)?.userName}</small></div><span className="chat-secure">TRÒ CHUYỆN RIÊNG TƯ</span></header>
          <div className="chat-messages">{messages.isPending && <p className="friends-empty">Đang tải tin nhắn…</p>}{messages.data?.length === 0 && <div className="chat-welcome"><FiMessageCircle/><b>Bắt đầu cuộc trò chuyện</b><span>Gửi lời chào đầu tiên tới người bạn này.</span></div>}{messages.data?.map((message) => <div key={message.id} className={`chat-bubble ${message.senderId === session.userId ? 'mine' : ''}`}><p>{message.content}</p><time>{new Date(message.createdDate).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}</time></div>)}{messages.isError && <p className="timeline-error" role="alert">{messages.error.message}</p>}</div>
          <form className="chat-composer" onSubmit={send}><input aria-label="Tin nhắn" maxLength={4000} value={text} onChange={(event) => setText(event.target.value)} placeholder="Viết tin nhắn…"/><button disabled={!text.trim()} aria-label="Gửi tin nhắn"><FiSend/></button></form></> : <div className="chat-placeholder"><div><FiMessageCircle/><h2>Một cuộc trò chuyện hay<br/><em>bắt đầu từ đây.</em></h2><p>Chọn một người bạn để xem tin nhắn và tiếp tục kết nối.</p></div></div>}
      </section>
    </div>
  </section>
}
