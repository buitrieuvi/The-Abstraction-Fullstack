import { useState } from 'react'
import { FiMessageCircle } from 'react-icons/fi'
import { useFriendActions, useFriends } from '../hooks/useFriends'

type Props = { searchTerm: string; selected: string; onSelect: (id: string) => void }

export function FriendsSidebar({ searchTerm, selected, onSelect }: Props) {
  const [friendId, setFriendId] = useState('')
  const friends = useFriends()
  const { requests, searchResults, sendRequest, accept } = useFriendActions(searchTerm)
  return (
      <aside className="friends-panel">
        {searchTerm.length >= 2 && <section className="friends-section"><div className="friends-section-heading"><h2>Kết quả tìm kiếm</h2><span>{searchResults.data?.length ?? 0}</span></div>{searchResults.isPending && <p className="friends-empty">Đang tìm…</p>}{searchResults.isError && <p className="timeline-error" role="alert">{searchResults.error.message}</p>}{searchResults.data?.length === 0 && <p className="friends-empty">Không tìm thấy người dùng phù hợp.</p>}{searchResults.data?.map((user) => <div className="person-row" key={user.userId}><div className="person-avatar">{(user.fullName || user.userName).slice(0, 1).toUpperCase()}</div><span className="person-name"><b>{user.fullName || user.userName}</b><small>@{user.userName}</small></span>{user.status === 'None' ? <button className="friend-action" onClick={() => sendRequest.mutate(user.userId)} disabled={sendRequest.isPending}>Kết bạn</button> : user.status === 'Received' ? <button className="friend-action" onClick={() => accept.mutate(user.userId)}>Chấp nhận</button> : <span className="friend-status">{user.status === 'Sent' ? 'Đã gửi' : 'Bạn bè'}</span>}</div>)}</section>}
        <form className="friend-invite" onSubmit={(event) => { event.preventDefault(); if (friendId.trim()) sendRequest.mutate(friendId.trim(), { onSuccess: () => setFriendId('') }) }}>
          <div><span className="section-label">LỜI MỜI NHANH</span><p>Gửi lời mời bằng ID người dùng</p></div>
          <div className="friend-invite-form"><input id="friend-id" value={friendId} onChange={(event) => setFriendId(event.target.value)} placeholder="User ID"/><button disabled={sendRequest.isPending || !friendId.trim()}>Gửi</button></div>
          {sendRequest.isError && <p className="timeline-error" role="alert">{sendRequest.error.message}</p>}
        </form>
        <section className="friends-section"><div className="friends-section-heading"><h2>Lời mời đang chờ</h2><span>{requests.data?.length ?? 0}</span></div>{requests.data?.length === 0 && <p className="friends-empty">Bạn chưa có lời mời mới.</p>}{requests.data?.map((request) => <div className="person-row" key={request.userId}><div className="person-avatar">{(request.fullName || request.userName).slice(0, 1).toUpperCase()}</div><span className="person-name"><b>{request.fullName || request.userName}</b><small>@{request.userName}</small></span><button className="friend-action" onClick={() => accept.mutate(request.userId)}>Chấp nhận</button></div>)}</section>
        <section className="friends-section friends-list"><div className="friends-section-heading"><h2>Bạn bè</h2><span>{friends.data?.length ?? 0}</span></div>{friends.data?.map((friend) => <button className={`person-row friend-select ${selected === friend.userId ? 'selected' : ''}`} key={friend.userId} onClick={() => onSelect(friend.userId)} aria-pressed={selected === friend.userId}><div className="person-avatar">{(friend.fullName || friend.userName).slice(0, 1).toUpperCase()}</div><span className="person-name"><b>{friend.fullName || friend.userName}</b><small>@{friend.userName}</small></span><FiMessageCircle/></button>)}{friends.isError && <p className="timeline-error" role="alert">{friends.error.message}</p>}{friends.data?.length === 0 && <p className="friends-empty">Kết bạn để bắt đầu trò chuyện.</p>}</section>
      </aside>
  )
}
