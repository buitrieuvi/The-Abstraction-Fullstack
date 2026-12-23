import { useQuery } from '@tanstack/react-query'
import { socialRequest } from '@/lib/api'
import { formatRelativeDate } from '@/utils/date'
import { type AuthSession } from '@/features/auth/types'
import { type FeedPost } from '@/features/feed/types'
import { PostImage } from '@/features/feed/components/PostImage'
import { PostManagement } from '@/features/feed/components/PostManagement'

export function OwnSocialPosts({ session, userId, editable }: { session: AuthSession; userId: string; editable: boolean }) {
  const posts = useQuery({ queryKey: ['social', 'user-posts', userId], queryFn: () => socialRequest<FeedPost[]>(`/social/users/${encodeURIComponent(userId)}/posts`, session.token) })
  return <section className="profile-posts"><div className="profile-posts-heading"><span className="section-label">BÀI VIẾT</span><span>{posts.data?.length ?? 0}</span></div>{posts.isPending && <p className="friends-empty">Đang tải bài viết…</p>}{posts.isError && <p className="timeline-error" role="alert">{posts.error.message}</p>}{posts.data?.length === 0 && <p className="friends-empty">Chưa có bài viết nào.</p>}<div className="timeline-list">{posts.data?.map((post) => <article className="timeline-post" key={post.id}><div className="timeline-post-head"><div className="timeline-author-avatar">{session.name.slice(0, 1).toLocaleUpperCase('vi')}</div><div className="timeline-author"><b>{session.name}</b><span>@{session.userName} · {formatRelativeDate(post.createdDate)}</span></div>{editable && <PostManagement post={post} session={session}/>}</div>{post.content && <p className="timeline-post-content">{post.content}</p>}{post.imageIds?.length > 0 && <div className={`timeline-post-images count-${Math.min(post.imageIds.length, 5)}`}>{post.imageIds.map((imageId) => <PostImage key={imageId} postId={post.id} imageId={imageId} token={session.token}/>)}</div>}<div className="timeline-stats"><span>{post.likeCount} lượt thích</span><span>{post.commentCount} bình luận</span></div></article>)}</div></section>
}
