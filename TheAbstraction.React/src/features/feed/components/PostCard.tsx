import { useState } from 'react'
import { FiHeart } from 'react-icons/fi'
import { useAuth } from '@/features/auth/context'
import type { FeedFriend } from '@/features/friends/types'
import { formatRelativeDate } from '@/utils/date'
import type { useFeed } from '../hooks/useFeed'
import type { FeedPost } from '../types'
import { FeedComments } from './FeedComments'
import { PostImage } from './PostImage'
import { PostImageGallery } from "./PostImageGallery";
import { PostContent } from "./PostContent";

type Props = { post: FeedPost; friends: FeedFriend[]; liked: boolean; toggleLike: ReturnType<typeof useFeed>['toggleLike'] }

export function PostCard({ post, friends, liked, toggleLike }: Props) {
  const session = useAuth()
  // const [expanded, setExpanded] = useState(false)
  const [galleryOpen, setGalleryOpen] = useState(false)
  const author = post.authorId === session.userId
    ? { fullName: session.name, userName: session.userName }
    : friends.find((friend) => friend.userId === post.authorId)
  return (
            <article className="timeline-post">
              <div className="space-y-3 py-3">
                {/* Post title */}
                <h2 className="
                  text-center text-2xl font-bold tracking-tight
                  text-white sm:text-3xl
                  leading-tight
                ">
                  {post.title}
                </h2>

                {/* Author and date */}
                <div className="flex flex-wrap items-center justify-center gap-3 text-sm">
                  <div className="flex items-center gap-2">
                    <span className="text-gray-500">Tác giả</span>
                    <span className="font-semibold text-gray-200">
                      {author?.fullName || 'Ẩn danh'}
                    </span>
                  </div>
                  <span className="h-1 w-1 rounded-full bg-gray-600" />
                  <time className="text-gray-500">
                    {formatRelativeDate(post.createdDate)}
                  </time>
                </div>
              </div>
              {post.imageIds?.length > 0 && (
                <div
                className={`mt-4 ${
                  post.imageIds.length === 1
                    ? "columns-1"
                    : `columns-2 gap-3 ${
                        post.imageIds.length === 2
                          ? "md:columns-2 xl:columns-2"
                          : "md:columns-3 xl:columns-3"
                      }`
                }`}
                >
                  {post.imageIds.slice(0, 3).map((imageId, index) => (
                    <div
                      key={imageId}
                      className="relative mb-3 break-inside-avoid overflow-hidden rounded-xl"
                    >
                      <PostImage
                        postId={post.id}
                        imageId={imageId}
                        token={session.token}
                      />

                      {index === 2 && post.imageIds.length > 3 && (
                      <button
                        type="button"
                        onClick={() => setGalleryOpen(true)}
                        aria-label={`Xem thêm ${post.imageIds.length - 3} ảnh`}
                        className="
                          absolute inset-0
                          grid cursor-pointer place-items-center
                          bg-black/30
                          backdrop-blur-md
                          text-4xl font-bold text-white
                          transition-all duration-300
                          hover:bg-black/50
                          hover:backdrop-blur-lg
                        "
                      >
                        +{post.imageIds.length - 3}
                      </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
              {galleryOpen && (
                <PostImageGallery
                  postId={post.id}
                  imageIds={post.imageIds}
                  token={session.token}
                  initialIndex={3}
                  onClose={() => setGalleryOpen(false)}
                />
              )}
              <PostContent content={post.content} />
              <div className="timeline-stats">
                <span>{post.likeCount} lượt thích</span>
                <span>{post.commentCount} bình luận</span>
              </div>
              <div className="timeline-actions">
                <button
                  type="button"
                  className={liked ? "is-liked" : ""}
                  aria-pressed={liked}
                  disabled={toggleLike.isPending}
                  onClick={() =>
                    toggleLike.mutate({
                      postId: post.id,
                      liked,
                    })
                  }
                >
                  <FiHeart />
                  {liked ? "Đã thích" : "Thích"}
                </button>
                <FeedComments
                  post={post}
                  session={session}
                  friends={friends}
                />
              </div>
            </article>
  )
}
