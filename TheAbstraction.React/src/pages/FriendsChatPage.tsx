import { useState } from 'react'
import { useLocation } from 'react-router'
import { ChatPanel } from '@/features/friends/components/ChatPanel'
import { FriendsSidebar } from '@/features/friends/components/FriendsSidebar'
import { useFriends } from '@/features/friends/hooks/useFriends'

export function FriendsChatPage() {
  const searchTerm = new URLSearchParams(useLocation().search).get('q')?.trim() ?? ''
  const [selected, setSelected] = useState('')
  const friends = useFriends()
  return <section className="friends-page">
    <div className="friends-heading"><div><span className="section-label">KẾT NỐI CỘNG ĐỒNG</span><h1 className="page-title">Bạn bè <em>& trò chuyện.</em></h1><p className="route-subtitle">Tìm những người cùng cảm hứng và giữ cuộc trò chuyện ở gần bạn.</p></div><div className="friends-online"><i/> {friends.data?.length ?? 0} BẠN BÈ</div></div>
    <div className="friends-layout">
      <FriendsSidebar searchTerm={searchTerm} selected={selected} onSelect={setSelected} />
      <ChatPanel key={selected} selected={selected} />
    </div>
  </section>
}
