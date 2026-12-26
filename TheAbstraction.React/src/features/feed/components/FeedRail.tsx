import { Link } from 'react-router'
import { FiArrowUpRight, FiPlus } from 'react-icons/fi'
import type { FeedFriend } from '@/features/friends/types'

export function FeedRail({ userName, friends }: { userName: string; friends?: FeedFriend[] }) {
  const session = { userName }
  const list = { data: friends }
  return (
      <aside className="feed-discovery-rail">
        <section className="feed-note-card">
          <span className="feed-note-mark">✳</span>
          <span className="section-label">GÓC CỦA BẠN</span>
          <h2>Những ý tưởng đẹp bắt đầu từ một lần chia sẻ.</h2>
          <Link to={`/profile/${session.userName}`}>
            Ghé hồ sơ của bạn <FiArrowUpRight />
          </Link>
        </section>
        <section className="feed-friends-card">
          <div className="feed-rail-heading">
            <span>BẠN BÈ</span>
            <Link to="/friends">Tất cả</Link>
          </div>
          {list.data?.slice(0, 4).map((friend) => (
            <Link
              className="feed-friend-row"
              to={`/profile/${friend.userName}`}
              key={friend.userId}
            >
              <span className="feed-friend-avatar">
                {(friend.fullName || friend.userName)
                  .slice(0, 1)
                  .toLocaleUpperCase("vi")}
              </span>
              <span>
                <b>{friend.fullName || friend.userName}</b>
                <small>@{friend.userName}</small>
              </span>
              <FiArrowUpRight />
            </Link>
          ))}
          {!list.data?.length && (
            <p className="feed-friends-empty">
              Kết nối với bạn bè để cùng chia sẻ cảm hứng.
            </p>
          )}
        </section>
        <Link className="feed-create-link" to="/products/new">
          <FiPlus /> Chia sẻ điều bạn đang làm
        </Link>
        <p className="feed-rail-footer">
          Một không gian nhỏ cho những ý tưởng lớn.
        </p>
      </aside>
  )
}
