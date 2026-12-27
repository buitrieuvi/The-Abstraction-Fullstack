import { useState, type FormEvent } from 'react'
import { FiImage, FiSend, FiX } from 'react-icons/fi'
import { SELF_AVATAR } from '@/lib/constants'
import type { useFeed } from '../hooks/useFeed'
import { ImageFilePreview } from './PostImage'
import { PostEditor } from './PostEditor'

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
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [plainText, setPlainText] = useState('')
  const [editorKey, setEditorKey] = useState(0)

  const [images, setImages] = useState<File[]>([])
  const [imageError, setImageError] = useState('')

  const submitPost = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const titleValue = title.trim()

    if (!plainText.trim() && !images.length) return

    publish.mutate(
      {
        // HTML content được lưu vào database
        text: content,
        title: titleValue,
        files: images,
      },
      {
        onSuccess: () => {
          setTitle('')
          setContent('')
          setPlainText('')
          setImages([])
          setImageError('')

          // Khởi tạo lại TipTap Editor
          setEditorKey((current) => current + 1)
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
    } else if (
      next.some((file) => !ALLOWED_TYPES.includes(file.type))
    ) {
      setImageError('Chỉ hỗ trợ JPG, PNG, WEBP và GIF.')
    } else if (
      next.some((file) => file.size > MAX_IMAGE_SIZE)
    ) {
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
    <form
      className="flex gap-3 rounded-xl border border-white/10 bg-[#17251f] p-4"
      onSubmit={submitPost}
    >
      {/* Avatar */}
      <img
        className="h-10 w-10 shrink-0 rounded-full object-cover"
        src={SELF_AVATAR}
        alt="Avatar"
      />

      <div className="min-w-0 flex-1 space-y-4">

        {/* Title */}
        <div className="space-y-2">
          <label
            htmlFor="feed-post-title"
            className="text-sm font-medium text-gray-300"
          >
            Tiêu đề bài viết
          </label>

          <input
            id="feed-post-title"
            type="text"
            maxLength={200}
            placeholder="Tiêu đề bài viết..."
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            className="
              w-full rounded-lg border border-white/10
              bg-[#111c18] px-4 py-3
              text-sm text-white outline-none
              placeholder:text-gray-500
              transition focus:border-red-400/60
            "
          />
        </div>

        {/* Rich text editor */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-300">
            Nội dung bài viết
          </label>

          <PostEditor
            key={editorKey}
            onChange={(html, text) => {
              setContent(html)
              setPlainText(text)
            }}
          />
        </div>

        {/* Image previews */}
        {images.length > 0 && (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {images.map((image, index) => (
              <div
                key={`${image.name}-${index}`}
                className="group relative min-w-0 overflow-hidden rounded-lg"
              >
                <ImageFilePreview file={image} />

                <button
                  type="button"
                  aria-label={`Bỏ ảnh ${image.name}`}
                  onClick={() => removeImage(index)}
                  className="
                    absolute right-2 top-2 grid h-8 w-8
                    place-items-center rounded-full
                    bg-black/60 text-white
                    opacity-100 transition
                    hover:bg-red-500
                    sm:opacity-0 sm:group-hover:opacity-100
                  "
                >
                  <FiX />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-3">

          <div className="text-xs text-gray-500">
            {plainText.length}/5000 ký tự
            <span className="mx-2">·</span>
            {images.length}/{MAX_IMAGES} ảnh
          </div>

          <div className="flex items-center gap-2">

            {/* Add image */}
            <label
              className="
                flex cursor-pointer items-center gap-2
                rounded-lg border border-white/10
                px-3 py-2 text-sm text-gray-300
                transition hover:bg-white/5 hover:text-white
              "
            >
              <FiImage />
              <span>Thêm ảnh</span>

              <input
                type="file"
                accept={ALLOWED_TYPES.join(',')}
                multiple
                hidden
                onChange={handleImageChange}
              />
            </label>

            {/* Submit */}
            <button
              type="submit"
              disabled={
                (!plainText.trim() && !title.trim() && !images.length) ||
                publish.isPending
              }
              className="
                flex items-center gap-2 rounded-lg
                bg-[#e34b44] px-4 py-2
                text-sm font-medium text-white
                transition hover:bg-[#ca3e38]
                disabled:cursor-not-allowed
                disabled:opacity-50
              "
            >
              <FiSend />

              {publish.isPending ? 'Đang đăng…' : 'Đăng bài'}
            </button>
          </div>
        </div>

        {/* Errors */}
        {(imageError || publish.isError) && (
          <p className="text-sm text-red-400" role="alert">
            {imageError || publish.error?.message}
          </p>
        )}
      </div>
    </form>
  )
}