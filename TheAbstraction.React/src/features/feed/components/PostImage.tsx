import { useEffect, useRef, useState } from 'react'
import { API } from '@/lib/api'

interface PostImageProps {
  postId: string
  imageId: string
  token: string
  blurred?: boolean
}

export function PostImage({ postId, imageId, token, blurred }: PostImageProps) {
  const [source, setSource] = useState('')
  const cardRef = useRef<HTMLDivElement>(null)
  const foilRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const abort = new AbortController()
    let objectUrl = ''

    setSource('')

    void fetch(
      `${API}/social/posts/${encodeURIComponent(postId)}/images/${encodeURIComponent(imageId)}`,
      {
        headers: { Authorization: `Bearer ${token}` },
        signal: abort.signal,
      },
    )
      .then((response) => {
        if (!response.ok) throw new Error('Unable to load image')
        return response.blob()
      })
      .then((blob) => {
        objectUrl = URL.createObjectURL(blob)
        setSource(objectUrl)
      })
      .catch(() => undefined)

    return () => {
      abort.abort()
      if (objectUrl) URL.revokeObjectURL(objectUrl)
    }
  }, [imageId, postId, token])

  // Tự động chạy animation sau khi ảnh tải xong
  useEffect(() => {
    const card = cardRef.current
    const foil = foilRef.current
    if (!source || !card || !foil) return
    // if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    // Lệch pha ngẫu nhiên để các ảnh không chuyển động cùng lúc
    const offset = Math.random() * 6000

    const tilt = card.animate(
      [
        { transform: 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale(0.97)' },
        { transform: 'perspective(1000px) rotateX(4deg) rotateY(-6deg) scale(0.99)' },
        { transform: 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale(0.97)' },
        { transform: 'perspective(1000px) rotateX(-4deg) rotateY(6deg) scale(0.99)' },
        { transform: 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale(0.97)' },
      ],
      { duration: 6000, iterations: Infinity, easing: 'ease-in-out', delay: -offset },
    )

    const shine = foil.animate(
      [
        { transform: 'translateX(-100%)', offset: 0 },
        { transform: 'translateX(100%)', offset: 0.5 },
        { transform: 'translateX(100%)', offset: 1 }, // nghỉ giữa hai lần lướt
      ],
      { duration: 4000, iterations: Infinity, easing: 'ease-in-out', delay: -offset },
    )

    return () => {
      tilt.cancel()
      shine.cancel()
    }
  }, [source])

  return (
    <div ref={cardRef} className="relative isolate overflow-hidden rounded-xl bg-neutral-900">
      {source ? (
        <>
          <img
          src={source}
          alt="Ảnh trong bài viết"
          className={`block h-auto w-full object-cover ${blurred ? 'scale-110 blur-xl' : ''}`}
        />

          {/* Dải sáng cầu vồng */}
          <div
            ref={foilRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -translate-x-full opacity-40 mix-blend-color-dodge"
            style={{
              background:
                'linear-gradient(125deg, transparent 30%, rgba(255,80,180,0.4) 42%, rgba(80,220,255,0.35) 50%, rgba(180,100,255,0.4) 58%, transparent 70%)',
            }}
          />

          {/* Viền kính */}
          <div className="pointer-events-none absolute inset-0 rounded-xl border border-white/20" />
        </>
      ) : (
        <div className="aspect-[4/5] w-full animate-pulse rounded-xl bg-neutral-800" aria-label="Đang tải ảnh" />
      )}
    </div>
  )
}

export function ImageFilePreview({ file }: { file: File }) {
  const [source, setSource] = useState('')

  useEffect(() => {
    const objectUrl = URL.createObjectURL(file)
    setSource(objectUrl)

    return () => URL.revokeObjectURL(objectUrl)
  }, [file])

  return source ? (
    <img src={source} alt={file.name} className="h-auto w-full rounded-lg object-contain" />
  ) : null
}
