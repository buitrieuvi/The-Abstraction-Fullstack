
import { useState, type FormEvent } from 'react'
import { FiImage, FiSend, FiX } from 'react-icons/fi'
import { SELF_AVATAR } from '@/lib/constants'
import type { useFeed } from '../hooks/useFeed'
import { ImageFilePreview } from './PostImage'

const MAX_IMAGES = 20
const MAX_IMAGE_SIZE = 5 * 1024 * 1024

const ALLOWED_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
]

export function PostComposer({
  publish,
}: {
  publish: ReturnType<typeof useFeed>['publish']
}) {
  const [content, setContent] = useState('')
  const [title, setTitle] = useState('')
  const [images, setImages] = useState<File[]>([])
  const [imageError, setImageError] = useState('')

  const submitPost = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const contentValue = content.trim()
    const titleValue = title.trim()

    if (!contentValue && !images.length) return

    publish.mutate(
      {
        text: contentValue,
        title: titleValue,
        files: images,
      },
      {
        onSuccess: () => {
          setContent('')
          setTitle('')
          setImages([])
          setImageError('')
        },
      },
    )
  }

  const handleImageChange = (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const selected = Array.from(event.target.files ?? [])

    if (!selected.length) return

    const next = [...images, ...selected]

    if (next.length > MAX_IMAGES) {
      setImageError(`Mỗi bài viết tối đa ${MAX_IMAGES} ảnh.`)
    } else if (next.some((file) => !ALLOWED_TYPES.includes(file.type))) {
      setImageError('Chỉ hỗ trợ JPG, PNG, WEBP và GIF.')
    } else if (next.some((file) => file.size > MAX_IMAGE_SIZE)) {
      setImageError('Mỗi ảnh có dung lượng tối đa 5 MB.')
    } else {
      setImages(next)
      setImageError('')
    }

    event.currentTarget.value = ''
  }

  const removeImage = (index: number) => {
    setImages((current) =>
      current.filter((_, fileIndex) => fileIndex !== index),
    )
    setImageError('')
  }

  return (
    <form className="post-composer" onSubmit={submitPost}>
      <img className="post-avatar" src={SELF_AVATAR} alt="" />

      <div className="composer-main">
        <label htmlFor="feed-post-title">
          Tiêu đề bài viết
        </label>

        <input
          id="feed-post-title"
          type="text"
          maxLength={200}
          placeholder="Tiêu đề bài viết..."
          value={title}
          onChange={(event) => setTitle(event.target.value)}
        />

        <label htmlFor="feed-post-content">
          Chia sẻ một điều với bạn bè
        </label>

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
                  aria-label={`Bỏ ảnh ${image.name}`}
                  onClick={() => removeImage(index)}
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
                accept={ALLOWED_TYPES.join(',')}
                multiple
                onChange={handleImageChange}
              />
            </label>

            <button
              type="submit"
              disabled={
                (!content.trim() && !title.trim() && !images.length) ||
                publish.isPending
              }
            >
              {publish.isPending ? (
                'Đang đăng…'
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
