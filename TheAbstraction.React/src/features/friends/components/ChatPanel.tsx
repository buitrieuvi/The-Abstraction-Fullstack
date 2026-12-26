import { useState, type FormEvent } from 'react'
import { FiMessageCircle, FiSend } from 'react-icons/fi'
import { useAuth } from '@/features/auth/context'
import { useChat } from '../hooks/useChat'
import { useFriends } from '../hooks/useFriends'

export function ChatPanel({ selected }: { selected: string }) {
  const session = useAuth()
  const friends = useFriends()
  const { messages, send } = useChat(selected)
  const [text, setText] = useState('')
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const content = text.trim()
    if (content && selected) send.mutate(content, { onSuccess: () => setText('') })
  }
  return (
      <section className="chat-panel" aria-label="Cuộc trò chuyện">
        {selected ? <><header className="chat-header"><div className="person-avatar">{(friends.data?.find((friend) => friend.userId === selected)?.fullName || '?').slice(0, 1).toUpperCase()}</div><div><b>{friends.data?.find((friend) => friend.userId === selected)?.fullName || 'Bạn bè'}</b><small>@{friends.data?.find((friend) => friend.userId === selected)?.userName}</small></div><span className="chat-secure">TRÒ CHUYỆN RIÊNG TƯ</span></header>
          <div className="chat-messages">{messages.isPending && <p className="friends-empty">Đang tải tin nhắn…</p>}{messages.data?.length === 0 && <div className="chat-welcome"><FiMessageCircle/><b>Bắt đầu cuộc trò chuyện</b><span>Gửi lời chào đầu tiên tới người bạn này.</span></div>}{messages.data?.map((message) => <div key={message.id} className={`chat-bubble ${message.senderId === session.userId ? 'mine' : ''}`}><p>{message.content}</p><time>{new Date(message.createdDate).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}</time></div>)}{messages.isError && <p className="timeline-error" role="alert">{messages.error.message}</p>}</div>
          <form className="chat-composer" onSubmit={submit}><input aria-label="Tin nhắn" maxLength={4000} value={text} onChange={(event) => setText(event.target.value)} placeholder="Viết tin nhắn…"/><button disabled={!text.trim() || send.isPending} aria-label="Gửi tin nhắn"><FiSend/></button></form>{send.isError && <p className="timeline-error" role="alert">{send.error.message}</p>}</> : <div className="chat-placeholder"><div><FiMessageCircle/><h2>Một cuộc trò chuyện hay<br/><em>bắt đầu từ đây.</em></h2><p>Chọn một người bạn để xem tin nhắn và tiếp tục kết nối.</p></div></div>}
      </section>
  )
}
