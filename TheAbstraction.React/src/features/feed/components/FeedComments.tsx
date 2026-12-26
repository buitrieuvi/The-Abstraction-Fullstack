import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { FiMessageCircle, FiSend } from "react-icons/fi";
import { socialRequest } from "@/lib/api";
import { formatRelativeDate } from "@/utils/date";
import { type AuthSession } from "@/features/auth/types";
import {
  FEED_KEY,
  type FeedComment,
  type FeedPost,
} from "@/features/feed/types";
import { type FeedFriend } from "@/features/friends/types";

export function FeedComments({
  post,
  session,
  friends,
}: {
  post: FeedPost;
  session: AuthSession;
  friends: FeedFriend[];
}) {
  const client = useQueryClient();
  const [open, setOpen] = useState(false);
  const [content, setContent] = useState("");
  const comments = useQuery({
    queryKey: ["social", "comments", post.id],
    queryFn: () =>
      socialRequest<FeedComment[]>(
        `/social/posts/${encodeURIComponent(post.id)}/comments`,
        session.token,
      ),
    enabled: open,
    staleTime: 30_000,
  });
  const addComment = useMutation({
    mutationFn: (text: string) =>
      socialRequest<FeedComment>(
        `/social/posts/${encodeURIComponent(post.id)}/comments`,
        session.token,
        { method: "POST", body: JSON.stringify({ content: text }) },
      ),
    onSuccess: () => {
      setContent("");
      void client.invalidateQueries({
        queryKey: ["social", "comments", post.id],
      });
      void client.invalidateQueries({
        queryKey: [...FEED_KEY, session.userId],
      });
    },
  });
  return (
    <div className="timeline-comment-area">
      <button
        type="button"
        className="timeline-comment-toggle"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
      >
        <FiMessageCircle />
        {open ? "Ẩn bình luận" : `Bình luận (${post.commentCount})`}
      </button>
      {open && (
        <div className="timeline-comments">
          {comments.isPending && (
            <p className="timeline-muted">Đang tải bình luận…</p>
          )}
          {comments.isError && (
            <p className="timeline-error" role="alert">
              {comments.error.message}
            </p>
          )}
          {comments.data?.map((comment) => {
            const author =
              comment.authorId === session.userId
                ? session.name
                : friends.find((friend) => friend.userId === comment.authorId)
                    ?.fullName || "Thành viên";
            return (
              <div className="timeline-comment" key={comment.id}>
                <div className="timeline-comment-avatar">
                  {author.slice(0, 1).toLocaleUpperCase("vi")}
                </div>
                <div>
                  <b>{author}</b>
                  <p>{comment.content}</p>
                  <small>{formatRelativeDate(comment.createdDate)}</small>
                </div>
              </div>
            );
          })}
          <form
            className="timeline-comment-form"
            onSubmit={(event) => {
              event.preventDefault();
              const text = content.trim();
              if (text) addComment.mutate(text);
            }}
          >
            <input
              aria-label="Viết bình luận"
              maxLength={1000}
              placeholder="Viết bình luận…"
              value={content}
              onChange={(event) => setContent(event.target.value)}
            />
            <button
              type="submit"
              disabled={!content.trim() || addComment.isPending}
              aria-label="Gửi bình luận"
            >
              <FiSend />
            </button>
          </form>
          {addComment.isError && (
            <p className="timeline-error" role="alert">
              {addComment.error.message}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
