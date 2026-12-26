import { useState, type FormEvent } from 'react'
import { FiImage, FiSend, FiX } from 'react-icons/fi'
import { SELF_AVATAR } from '@/lib/constants'
import type { useFeed } from '../hooks/useFeed'
import { ImageFilePreview } from './PostImage'

const MAX_IMAGES = 20

export function PostComposer({ publish }: { publish: ReturnType<typeof useFeed>['publish'] }) {
  const [content, setContent] = useState('')
  const [images, setImages] = useState<File[]>([])
  const [imageError, setImageError] = useState('')
  const submitPost = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const text = content.trim()
    if (!text && !images.length) return
    publish.mutate({ text, files: images }, {
      onSuccess: () => {
        setContent('')
        setImages([])
        setImageError('')
      },
    })
  }
  return (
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
  )
}
