import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { FiCheck, FiEdit2, FiTrash2, FiX } from "react-icons/fi";
import { socialRequest } from "@/lib/api";
import { type AuthSession } from "@/features/auth/types";
import { FEED_KEY, type FeedPost } from "@/features/feed/types";

export function PostManagement({
  post,
  session,
}: {
  post: FeedPost;
  session: AuthSession;
}) {
  const client = useQueryClient();
  const [editing, setEditing] = useState(false);
  const [content, setContent] = useState(post.content);
  const refresh = () => {
    void client.invalidateQueries({ queryKey: [...FEED_KEY, session.userId] });
    void client.invalidateQueries({ queryKey: ["social", "user-posts"] });
  };
  const update = useMutation({
    mutationFn: () =>
      socialRequest<FeedPost>(
        `/social/posts/${encodeURIComponent(post.id)}`,
        session.token,
        { method: "PUT", body: JSON.stringify({ content }) },
      ),
    onSuccess: () => {
      setEditing(false);
      refresh();
    },
  });
  const remove = useMutation({
    mutationFn: () =>
      socialRequest<void>(
        `/social/posts/${encodeURIComponent(post.id)}`,
        session.token,
        { method: "DELETE" },
      ),
    onSuccess: refresh,
  });
  if (editing)
    return (
      <form
        className="post-edit-inline"
        onSubmit={(event) => {
          event.preventDefault();
          update.mutate();
        }}
      >
        <textarea
          aria-label="Sửa nội dung bài viết"
          maxLength={5000}
          value={content}
          onChange={(event) => setContent(event.target.value)}
        />
        <div>
          <button type="submit" disabled={update.isPending}>
            <FiCheck /> Lưu
          </button>
          <button
            type="button"
            onClick={() => {
              setContent(post.content);
              setEditing(false);
            }}
          >
            <FiX /> Hủy
          </button>
        </div>
        {update.isError && (
          <p className="timeline-error" role="alert">
            {update.error.message}
          </p>
        )}
      </form>
    );
  return (
    <div className="post-management">
      <button
        className="timeline-delete mr-2"
        type="button"
        title="Sửa bài viết"
        aria-label="Sửa bài viết"
        onClick={() => {
          setContent(post.content);
          setEditing(true);
        }}
      >
        <FiEdit2 />
      </button>
      <button
        className="timeline-delete mr-2"
        type="button"
        title="Xóa bài viết"
        aria-label="Xóa bài viết"
        disabled={remove.isPending}
        onClick={() => window.confirm("Xóa bài viết này?") && remove.mutate()}
      >
        <FiTrash2 />
      </button>
      {remove.isError && (
        <p className="timeline-error" role="alert">
          {remove.error.message}
        </p>
      )}
    </div>
  );
}
