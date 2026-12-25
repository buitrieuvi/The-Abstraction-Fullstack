import type * as React from "react";
import { useState } from "react";
import { Link } from "react-router";
import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import {
  FiArrowUpRight,
  FiHeart,
  FiImage,
  FiPlus,
  FiSend,
  FiX,
} from "react-icons/fi";
import { socialRequest } from "@/lib/api";
import { SELF_AVATAR } from "@/lib/constants";
import { formatRelativeDate } from "@/utils/date";
import { EmptyState } from "@/components/EmptyState";
import { useAuth } from "@/features/auth/context";
import { FEED_KEY, type FeedPost } from "@/features/feed/types";
import { FeedComments } from "@/features/feed/components/FeedComments";
import {
  ImageFilePreview,
  PostImage,
} from "@/features/feed/components/PostImage";
import { PostManagement } from "@/features/feed/components/PostManagement";
import { FRIENDS_KEY, type FeedFriend } from "@/features/friends/types";

export function FeedPage() {
  const MAX_IMAGES = 20;

  const [expandedPosts, setExpandedPosts] = useState<string[]>([]);

  const session = useAuth();
  const client = useQueryClient();
  const [content, setContent] = useState("");
  const [images, setImages] = useState<File[]>([]);
  const [imageError, setImageError] = useState("");
  const [likedIds, setLikedIds] = useState<string[]>(() =>
    readLocal(`abstraction-liked-posts-${session.userId}`, []),
  );
  const friends = useQuery({
    queryKey: [...FRIENDS_KEY, session.userId],
    queryFn: () =>
      socialRequest<FeedFriend[]>("/social/friends", session.token),
    staleTime: 60_000,
  });
  const feed = useInfiniteQuery({
    queryKey: [...FEED_KEY, session.userId],
    initialPageParam: 1,
    queryFn: ({ pageParam }) =>
      socialRequest<FeedPost[]>(
        `/social/feed?page=${pageParam}&pageSize=20`,
        session.token,
      ),
    getNextPageParam: (lastPage, pages) =>
      lastPage.length === 20 ? pages.length + 1 : undefined,
  });
  const publish = useMutation({
    mutationFn: ({ text, files }: { text: string; files: File[] }) => {
      const body = new FormData();
      body.append("content", text);
      files.forEach((file) => body.append("images", file));
      return socialRequest<FeedPost>("/social/posts", session.token, {
        method: "POST",
        body,
      });
    },
    onSuccess: () => {
      setContent("");
      setImages([]);
      setImageError("");
      void client.invalidateQueries({
        queryKey: [...FEED_KEY, session.userId],
      });
    },
  });
  const toggleLike = useMutation({
    mutationFn: ({ postId, liked }: { postId: string; liked: boolean }) =>
      socialRequest<void>(
        `/social/posts/${encodeURIComponent(postId)}/like`,
        session.token,
        { method: liked ? "DELETE" : "POST" },
      ),
    onMutate: async ({ postId, liked }) => {
      await client.cancelQueries({ queryKey: [...FEED_KEY, session.userId] });
      const previous = client.getQueryData<typeof feed.data>([
        ...FEED_KEY,
        session.userId,
      ]);
      client.setQueryData<typeof feed.data>(
        [...FEED_KEY, session.userId],
        (current) =>
          current && {
            ...current,
            pages: current.pages.map((page) =>
              page.map((post) =>
                post.id === postId
                  ? {
                      ...post,
                      likeCount: Math.max(0, post.likeCount + (liked ? -1 : 1)),
                    }
                  : post,
              ),
            ),
          },
      );
      const next = liked
        ? likedIds.filter((id) => id !== postId)
        : [...likedIds, postId];
      setLikedIds(next);
      try {
        localStorage.setItem(
          `abstraction-liked-posts-${session.userId}`,
          JSON.stringify(next),
        );
      } catch {
        /* This preference is optional. */
      }
      return { previous, previousLiked: likedIds };
    },
    onError: (_error, _variables, context) => {
      if (context?.previous)
        client.setQueryData([...FEED_KEY, session.userId], context.previous);
      if (context?.previousLiked) {
        setLikedIds(context.previousLiked);
        try {
          localStorage.setItem(
            `abstraction-liked-posts-${session.userId}`,
            JSON.stringify(context.previousLiked),
          );
        } catch {
          /* This preference is optional. */
        }
      }
    },
  });
  const friendsById = new Map(
    (friends.data ?? []).map((friend) => [friend.userId, friend]),
  );
  const posts = feed.data?.pages.flat() ?? [];
  const submitPost = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const text = content.trim();
    if (text || images.length) publish.mutate({ text, files: images });
  };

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
          {friends.data?.slice(0, 4).map((friend) => (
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
          {!friends.data?.length && (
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
      <form className="post-composer" onSubmit={submitPost}>
        <img className="post-avatar" src={SELF_AVATAR} alt="" />
        <div className="composer-main">
          <label htmlFor="feed-post-content">Chia sẻ một điều với bạn bè</label>
          <textarea
            id="feed-post-content"
            maxLength={2000}
            placeholder="Bạn đang nghĩ gì?"
            value={content}
            onChange={(event) => setContent(event.target.value)}
          />
          {images.length > 0 && (
            <div className="composer-image-previews">
              {images.map((image, index) => (
                <div key={`${image.name}-${index}`}>
                  <ImageFilePreview file={image} />
                  <button
                    type="button"
                    aria-label="Bỏ ảnh"
                    onClick={() =>
                      setImages((current) =>
                        current.filter((_, fileIndex) => fileIndex !== index),
                      )
                    }
                  >
                    <FiX />
                  </button>
                </div>
              ))}
            </div>
          )}
          <div className="composer-footer">
            <span>
              {content.length}/2000 · {images.length}/{MAX_IMAGES} ảnh
            </span>
            <div className="composer-buttons">
              <label className="composer-image-button">
                <FiImage /> Thêm ảnh
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  multiple
                  onChange={(event) => {
                    const selected = Array.from(event.target.files ?? []);
                    const next = [...images, ...selected];
                    if (next.length > MAX_IMAGES)
                      setImageError(`Mỗi bài viết tối đa ${MAX_IMAGES} ảnh.`);
                    else if (next.some((file) => file.size > 5 * 1024 * 1024))
                      setImageError("Mỗi ảnh tối đa 5 MB.");
                    else {
                      setImages(next);
                      setImageError("");
                    }
                    event.currentTarget.value = "";
                  }}
                />
              </label>
              <button
                type="submit"
                disabled={
                  (!content.trim() && !images.length) || publish.isPending
                }
              >
                {publish.isPending ? (
                  "Đang đăng…"
                ) : (
                  <>
                    <FiSend /> Đăng bài
                  </>
                )}
              </button>
            </div>
          </div>
          {(imageError || publish.isError) && (
            <p className="timeline-error" role="alert">
              {imageError || publish.error?.message}
            </p>
          )}
        </div>
      </form>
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
            friends.data?.length
              ? "Hãy đăng bài đầu tiên để bắt đầu cuộc trò chuyện."
              : "Kết nối với bạn bè để xem bài viết của mọi người tại đây."
          }
        />
      )}

      <div className="timeline-list">
        {posts.map((post) => {
          const author =
            post.authorId === session.userId
              ? { fullName: session.name, userName: session.userName }
              : friendsById.get(post.authorId);
          return (
            <article className="timeline-post" key={post.id}>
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
              {post.imageIds?.length > 0 && (
                <div
                  className={`mt-4 columns-2 gap-3 ${
                    post.imageIds.length === 2
                      ? "md:columns-2 xl:columns-2"
                      : "md:columns-3 xl:columns-3"
                  }`}
                >
                  {post.imageIds
                    .slice(0, expandedPosts.includes(post.id) ? undefined : 3)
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
                          !expandedPosts.includes(post.id) && (
                            <button
                              type="button"
                              onClick={() =>
                                setExpandedPosts((ids) => [...ids, post.id])
                              }
                              aria-label={`Xem thêm ${post.imageIds.length - 3} ảnh`}
                              className="absolute inset-0 grid cursor-pointer place-items-center bg-black/30 text-4xl font-bold text-white backdrop-blur-xl"
                            >
                              +{post.imageIds.length - 3}
                            </button>
                          )}
                      </div>
                    ))}
                  {expandedPosts.includes(post.id) && (
                    <div className="relative mb-3 break-inside-avoid overflow-hidden rounded-xl">
                      <PostImage
                        postId={post.id}
                        imageId={post.imageIds[0]}
                        token={session.token}
                      />

                      <button
                        type="button"
                        onClick={() =>
                          setExpandedPosts((ids) =>
                            ids.filter((id) => id !== post.id),
                          )
                        }
                        className="absolute inset-0 grid cursor-pointer place-items-center bg-black/30 text-2xl font-bold text-white backdrop-blur-xl"
                      >
                        Thu gọn
                      </button>
                    </div>
                  )}
                </div>
              )}

              <div className="timeline-stats">
                <span>{post.likeCount} lượt thích</span>
                <span>{post.commentCount} bình luận</span>
              </div>
              <div className="timeline-actions">
                <button
                  type="button"
                  className={likedIds.includes(post.id) ? "is-liked" : ""}
                  aria-pressed={likedIds.includes(post.id)}
                  disabled={toggleLike.isPending}
                  onClick={() =>
                    toggleLike.mutate({
                      postId: post.id,
                      liked: likedIds.includes(post.id),
                    })
                  }
                >
                  <FiHeart />
                  {likedIds.includes(post.id) ? "Đã thích" : "Thích"}
                </button>
                <FeedComments
                  post={post}
                  session={session}
                  friends={friends.data ?? []}
                />
              </div>
            </article>
          );
        })}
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

export function readLocal<T>(key: string, fallback: T): T {
  try {
    const value = localStorage.getItem(key);
    if (!value) {
      localStorage.setItem(key, JSON.stringify(fallback));
      return fallback;
    }
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
}
