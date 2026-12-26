import { EmptyState } from '@/components/EmptyState'
import { useAuth } from '@/features/auth/context'
import { FeedRail } from '@/features/feed/components/FeedRail'
import { PostCard } from '@/features/feed/components/PostCard'
import { PostComposer } from '@/features/feed/components/PostComposer'
import { useFeed } from '@/features/feed/hooks/useFeed'
import { useFriends } from '@/features/friends/hooks/useFriends'

export function FeedPage() {
  const session = useAuth()
  const { data: friends = [] } = useFriends()
  const { feed, publish, toggleLike, likedIds, posts } = useFeed()
  return (
    <section className="timeline-page mx-auto w-full">
      <div className="timeline-heading">
        <div>
          <p className="section-label">KẾT NỐI CÙNG BẠN BÈ</p>
          <h1 className="page-title">
            Bản tin <em>hôm nay.</em>
          </h1>
          <p className="route-subtitle">
            Chia sẻ điều đang nghĩ và cập nhật từ những người bạn kết nối.
          </p>
        </div>
        <span className="timeline-live">
          <i /> ĐANG HOẠT ĐỘNG
        </span>
      </div>
      <FeedRail userName={session.userName} friends={friends} />
      <PostComposer publish={publish} />
      <div className="timeline-toolbar">
        <div>
          <span className="section-label">DÒNG THỜI GIAN</span>
          <h2>Bài viết mới nhất</h2>
        </div>
        <span>{posts.length} bài đã tải</span>
      </div>
      {feed.isPending && (
        <div className="timeline-state">
          <span className="loading-ring" />
          <p>Đang tải bản tin…</p>
        </div>
      )}
      {feed.isError && (
        <div className="timeline-message">
          <b>Không tải được bản tin</b>
          <p>{feed.error.message}</p>
          <button onClick={() => void feed.refetch()}>Thử lại</button>
        </div>
      )}
      {!feed.isPending && !feed.isError && posts.length === 0 && (
        <EmptyState
          title="Bản tin còn yên ắng"
          detail={
            friends.length
              ? "Hãy đăng bài đầu tiên để bắt đầu cuộc trò chuyện."
              : "Kết nối với bạn bè để xem bài viết của mọi người tại đây."
          }
        />
      )}

      <div className="timeline-list">
        {posts.map((post) => (
          <PostCard key={post.id} post={post} friends={friends} liked={likedIds.includes(post.id)} toggleLike={toggleLike} />
        ))}
      </div>
      {feed.hasNextPage && (
        <button
          className="timeline-load-more"
          disabled={feed.isFetchingNextPage}
          onClick={() => void feed.fetchNextPage()}
        >
          {feed.isFetchingNextPage ? "Đang tải…" : "Xem bài viết cũ hơn"}
        </button>
      )}
    </section>
  );
}
