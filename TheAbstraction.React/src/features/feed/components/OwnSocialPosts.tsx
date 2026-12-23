import { useQuery } from '@tanstack/react-query'
import { socialRequest } from '@/lib/api'
import { formatRelativeDate } from '@/utils/date'
import { type AuthSession } from '@/features/auth/types'
import { type FeedPost } from '@/features/feed/types'
import { PostImage } from '@/features/feed/components/PostImage'
import { PostManagement } from '@/features/feed/components/PostManagement'

export function OwnSocialPosts({ session, userId, editable }: { session: AuthSession; userId: string; editable: boolean }) {
  const posts = useQuery({
    queryKey: ['social', 'user-posts', userId],
    queryFn: () => socialRequest<FeedPost[]>(`/social/users/${encodeURIComponent(userId)}/posts`, session.token),
  })

  return (
    <section className="profile-posts">
      {posts.isPending && <p className="friends-empty">Đang tải bài viết…</p>}
      {posts.isError && <p className="timeline-error" role="alert">{posts.error.message}</p>}
      {posts.data?.length === 0 && <p className="friends-empty">Chưa có bài viết nào.</p>}

      <div className="timeline-list">
        {posts.data?.map((post) => (
          <article className="timeline-post" key={post.id}>
            <div className="timeline-post-head">
              <div className="timeline-author-avatar">{session.name.slice(0, 1).toLocaleUpperCase('vi')}</div>
              <div className="timeline-author">
                <b>{session.name}</b>
                <span>@{session.userName} · {formatRelativeDate(post.createdDate)}</span>
              </div>
              {editable && <PostManagement post={post} session={session}/>}
            </div>

            {post.content && <p className="timeline-post-content">{post.content}</p>}

            {/* Ảnh xếp so le kiểu Pinterest */}
            {post.imageIds?.length > 0 && (
              <div className="mt-4 columns-2 gap-3 sm:columns-3 lg:columns-4 xl:columns-3">
                {post.imageIds.map((imageId) => (
                  <div key={imageId} className="mb-3 break-inside-avoid">
                    <PostImage postId={post.id} imageId={imageId} token={session.token}/>
                  </div>
                ))}
              </div>
            )}

            <div className="timeline-stats">
              <span>{post.likeCount} lượt thích</span>
              <span>{post.commentCount} bình luận</span>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
