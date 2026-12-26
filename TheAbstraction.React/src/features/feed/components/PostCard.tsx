import { useState } from 'react'
import { FiHeart } from 'react-icons/fi'
import { useAuth } from '@/features/auth/context'
import type { FeedFriend } from '@/features/friends/types'
import { formatRelativeDate } from '@/utils/date'
import type { useFeed } from '../hooks/useFeed'
import type { FeedPost } from '../types'
import { FeedComments } from './FeedComments'
import { PostImage } from './PostImage'
import { PostManagement } from './PostManagement'

import { PostImageGallery } from "./PostImageGallery";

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
              <div className="timeline-post-head">
                <div className="timeline-author-avatar">
                  {(author?.fullName || author?.userName || "M")
                    .trim()
                    .slice(0, 1)
                    .toLocaleUpperCase("vi")}
                </div>
                <div className="timeline-author">
                  <b>{author?.fullName || author?.userName || "Thành viên"}</b>
                  <span>
                    @{author?.userName || "ban-be"} ·{" "}
                    {formatRelativeDate(post.createdDate)}
                  </span>
                </div>
                {post.authorId === session.userId && (
                  <PostManagement post={post} session={session} />
                )}
              </div>

              <p className="timeline-post-content">{post.content}</p>
              {/* {post.imageIds?.length > 0 && (
                <div
                  className={`mt-4 columns-2 gap-3 ${
                    post.imageIds.length === 2
                      ? "md:columns-2 xl:columns-2"
                      : "md:columns-3 xl:columns-3"
                  }`}
                >
                  {post.imageIds
                    .slice(0, expanded ? undefined : 3)
                    .map((imageId, index) => (
                      <div
                        key={imageId}
                        className="relative mb-3 break-inside-avoid overflow-hidden rounded-xl"
                      >
                        <PostImage
                          postId={post.id}
                          imageId={imageId}
                          token={session.token}
                        />

                        {index === 2 &&
                          post.imageIds.length > 3 &&
                          !expanded && (
                            <button
                              type="button"
                              onClick={() =>
                                setExpanded(true)
                              }
                              aria-label={`Xem thêm ${post.imageIds.length - 3} ảnh`}
                              className="absolute inset-0 grid cursor-pointer place-items-center bg-black/30 text-4xl font-bold text-white backdrop-blur-xl"
                            >
                              +{post.imageIds.length - 3}
                            </button>
                          )}
                      </div>
                    ))}
                  {expanded && (
                    <div className="relative mb-3 break-inside-avoid overflow-hidden rounded-xl">
                      <PostImage
                        postId={post.id}
                        imageId={post.imageIds[0]}
                        token={session.token}
                      />

                      <button
                        type="button"
                        onClick={() =>
                          setExpanded(false)
                        }
                        className="absolute inset-0 grid cursor-pointer place-items-center bg-black/30 text-2xl font-bold text-white backdrop-blur-xl"
                      >
                        Thu gọn
                      </button>
                    </div>
                  )}
                </div>
              )} */}

              {post.imageIds?.length > 0 && (
                <div
                  className={`mt-4 columns-2 gap-3 ${
                    post.imageIds.length === 2
                      ? "md:columns-2 xl:columns-2"
                      : "md:columns-3 xl:columns-3"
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
