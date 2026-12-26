
import { useEffect, useState } from "react";
import { FiChevronLeft, FiChevronRight, FiX } from "react-icons/fi";
import { PostImage } from "./PostImage";

type Props = {
  postId: string;
  imageIds: string[];
  token: string;
  initialIndex?: number;
  onClose: () => void;
};

const PAGE_SIZE = 2;

export function PostImageGallery({
  postId,
  imageIds,
  token,
  initialIndex = 0,
  onClose,
}: Props) {
  const [page, setPage] = useState(
    Math.floor(initialIndex / PAGE_SIZE),
  );

  const totalPages = Math.ceil(imageIds.length / PAGE_SIZE);

  const startIndex = page * PAGE_SIZE;
  const currentImages = imageIds.slice(
    startIndex,
    startIndex + PAGE_SIZE,
  );

  const previousPage = () => {
    setPage((current) => Math.max(0, current - 1));
  };

  const nextPage = () => {
    setPage((current) =>
      Math.min(totalPages - 1, current + 1),
    );
  };

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
      if (event.key === "ArrowLeft") previousPage();
      if (event.key === "ArrowRight") nextPage();
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose, totalPages]);

  return (
    <div
      className="fixed inset-0 z-[9999] flex flex-col bg-black/95"
      role="dialog"
      aria-modal="true"
      aria-label="Thư viện ảnh bài viết"
    >
      {/* Header */}
      <header className="flex items-center justify-between px-6 py-4 text-white">
        <div>
          <h2 className="text-lg font-semibold">
            Thư viện ảnh
          </h2>

          <p className="text-sm text-white/50">
            {imageIds.length} ảnh
          </p>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Đóng thư viện ảnh"
          className="rounded-full p-3 transition hover:bg-white/10"
        >
          <FiX size={24} />
        </button>
      </header>

      {/* Gallery */}
      <main className="flex flex-1 items-center justify-center gap-5 overflow-hidden px-6 py-4">
        <button
          type="button"
          onClick={previousPage}
          disabled={page === 0}
          aria-label="Trang trước"
          className="shrink-0 rounded-full p-3 text-white transition hover:bg-white/10 disabled:opacity-20"
        >
          <FiChevronLeft size={32} />
        </button>

        <div className="grid h-full min-h-0 w-full max-w-6xl grid-cols-1 gap-4 md:grid-cols-2">
          {currentImages.map((imageId) => (
        <div
          key={imageId}
          className="flex min-h-0 items-center justify-center overflow-hidden rounded-xl bg-white/5 p-4"
        >
          <div className="h-[65%] w-[75%] overflow-hidden rounded-lg">
            <PostImage
              postId={postId}
              imageId={imageId}
              token={token}
            />
          </div>
        </div>
          ))}
        </div>

        <button
          type="button"
          onClick={nextPage}
          disabled={page >= totalPages - 1}
          aria-label="Trang tiếp theo"
          className="shrink-0 rounded-full p-3 text-white transition hover:bg-white/10 disabled:opacity-20"
        >
          <FiChevronRight size={32} />
        </button>
      </main>

      {/* Footer */}
      <footer className="flex items-center justify-center gap-4 px-6 py-5 text-white">
        <span className="text-sm text-white/60">
          Ảnh {startIndex + 1}
          {" - "}
          {Math.min(startIndex + PAGE_SIZE, imageIds.length)}
          {" / "}
          {imageIds.length}
        </span>

        <span className="rounded-full bg-white/10 px-4 py-2 text-sm">
          {page + 1} / {totalPages}
        </span>
      </footer>
    </div>
  );
}
