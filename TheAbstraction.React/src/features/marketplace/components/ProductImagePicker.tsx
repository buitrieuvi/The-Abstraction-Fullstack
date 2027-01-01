import { useEffect, useState } from 'react'
import { FiImage, FiX } from 'react-icons/fi'
import { ALLOWED_IMAGE_TYPES, MAX_PRODUCT_IMAGES, productImageUrl, validateImageFile } from '@/lib/media'

type Props = {
  productId?: string
  existingImageIds?: string[]
  legacyImageUrl?: string
  files: File[]
  onFilesChange: (files: File[]) => void
  onDeleteExisting?: (imageId: string) => void
  deletingImageId?: string | null
  onError: (message: string) => void
}

function LocalFilePreview({ file }: { file: File }) {
  const [url, setUrl] = useState('')
  useEffect(() => {
    const objectUrl = URL.createObjectURL(file)
    setUrl(objectUrl)
    return () => URL.revokeObjectURL(objectUrl)
  }, [file])
  return url ? <img src={url} alt={file.name} className="size-full object-cover" /> : null
}

export function ProductImagePicker({
  productId,
  existingImageIds = [],
  legacyImageUrl,
  files,
  onFilesChange,
  onDeleteExisting,
  deletingImageId,
  onError,
}: Props) {
  const totalCount = existingImageIds.length + files.length

  const handleSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(event.target.files ?? [])
    event.currentTarget.value = ''
    if (!selected.length) return
    if (totalCount + selected.length > MAX_PRODUCT_IMAGES) {
      onError(`Mỗi sản phẩm tối đa ${MAX_PRODUCT_IMAGES} ảnh.`)
      return
    }
    for (const file of selected) {
      const err = validateImageFile(file)
      if (err) {
        onError(err)
        return
      }
    }
    onError('')
    onFilesChange([...files, ...selected])
  }

  return (
    <div className="listing-wide flex flex-col gap-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span>Ảnh sản phẩm ({totalCount}/{MAX_PRODUCT_IMAGES})</span>
        <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-border px-3 py-1.5 text-sm font-normal hover:bg-muted">
          <FiImage /> Chọn ảnh
          <input
            type="file"
            accept={ALLOWED_IMAGE_TYPES.join(',')}
            multiple
            hidden
            onChange={handleSelect}
          />
        </label>
      </div>
      {(existingImageIds.length > 0 || files.length > 0 || legacyImageUrl) && (
        <div className="flex flex-wrap gap-2">
          {productId && existingImageIds.map((imageId) => (
            <div key={imageId} className="group relative size-20 overflow-hidden rounded-lg border border-border bg-muted">
              <img src={productImageUrl(productId, imageId)} alt="" className="size-full object-cover" />
              {onDeleteExisting && (
                <button
                  type="button"
                  aria-label="Xóa ảnh"
                  disabled={deletingImageId === imageId}
                  onClick={() => onDeleteExisting(imageId)}
                  className="absolute right-1 top-1 grid size-6 place-items-center rounded-full bg-black/70 text-white hover:bg-red-500 disabled:opacity-50"
                >
                  <FiX />
                </button>
              )}
            </div>
          ))}
          {existingImageIds.length === 0 && legacyImageUrl && (
            <div className="relative size-20 overflow-hidden rounded-lg border border-border bg-muted" title="Ảnh URL cũ">
              <img src={legacyImageUrl} alt="" className="size-full object-cover" />
            </div>
          )}
          {files.map((file, index) => (
            <div key={`${file.name}-${index}`} className="group relative size-20 overflow-hidden rounded-lg border border-border bg-muted">
              <LocalFilePreview file={file} />
              <button
                type="button"
                aria-label={`Bỏ ảnh ${file.name}`}
                onClick={() => {
                  onError('')
                  onFilesChange(files.filter((_, fileIndex) => fileIndex !== index))
                }}
                className="absolute right-1 top-1 grid size-6 place-items-center rounded-full bg-black/70 text-white hover:bg-red-500"
              >
                <FiX />
              </button>
            </div>
          ))}
        </div>
      )}
      <small className="text-xs text-muted-foreground">Hỗ trợ JPG, PNG, WEBP, GIF (tối đa 5 MB mỗi ảnh).</small>
    </div>
  )
}
