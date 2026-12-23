
// import { useEffect, useRef, useState } from 'react'
// import type { CSSProperties, MouseEvent } from 'react'
// import { API } from '@/lib/api'

// interface PostImageProps {
//   postId: string
//   imageId: string
//   token: string
// }

// interface CardStyle extends CSSProperties {
//   '--pointer-x': string
//   '--pointer-y': string
//   '--rotate-x': string
//   '--rotate-y': string
// }

// export function PostImage({ postId, imageId, token }: PostImageProps) {
//   const [source, setSource] = useState('')
//   const [active, setActive] = useState(false)
//   const cardRef = useRef<HTMLDivElement>(null)

//   useEffect(() => {
//     const abort = new AbortController()
//     let objectUrl = ''

//     setSource('')

//     void fetch(
//       `${API}/social/posts/${encodeURIComponent(postId)}/images/${encodeURIComponent(imageId)}`,
//       {
//         headers: { Authorization: `Bearer ${token}` },
//         signal: abort.signal,
//       },
//     )
//       .then((response) => {
//         if (!response.ok) throw new Error('Unable to load image')
//         return response.blob()
//       })
//       .then((blob) => {
//         objectUrl = URL.createObjectURL(blob)
//         setSource(objectUrl)
//       })
//       .catch(() => undefined)

//     return () => {
//       abort.abort()
//       if (objectUrl) URL.revokeObjectURL(objectUrl)
//     }
//   }, [imageId, postId, token])

//   const handleMouseMove = (event: MouseEvent<HTMLDivElement>) => {
//     const card = cardRef.current
//     if (!card) return

//     const rect = card.getBoundingClientRect()

//     const x = (event.clientX - rect.left) / rect.width
//     const y = (event.clientY - rect.top) / rect.height

//     const rotateX = (0.5 - y) * 18
//     const rotateY = (x - 0.5) * 18

//     card.style.setProperty('--pointer-x', `${x * 100}%`)
//     card.style.setProperty('--pointer-y', `${y * 100}%`)
//     card.style.setProperty('--rotate-x', `${rotateX}deg`)
//     card.style.setProperty('--rotate-y', `${rotateY}deg`)

//     setActive(true)
//   }

//   const resetCard = () => {
//     const card = cardRef.current
//     if (!card) return

//     setActive(false)
//     card.style.setProperty('--pointer-x', '50%')
//     card.style.setProperty('--pointer-y', '50%')
//     card.style.setProperty('--rotate-x', '0deg')
//     card.style.setProperty('--rotate-y', '0deg')
//   }

//   const style: CardStyle = {
//     '--pointer-x': '50%',
//     '--pointer-y': '50%',
//     '--rotate-x': '0deg',
//     '--rotate-y': '0deg',
//   }

//   return (
//     <div
//       ref={cardRef}
//       className="
//         group relative isolate overflow-hidden rounded-xl
//         bg-neutral-900
//         [perspective:1000px]
//         [transform-style:preserve-3d]
//       "
//       style={style}
//       onMouseMove={handleMouseMove}
//       onMouseLeave={resetCard}
//     >
//       {source ? (
//         <div
//           className="
//             relative overflow-hidden rounded-xl
//             transform-gpu
//             transition-transform duration-200 ease-out
//             motion-reduce:transition-none
//           "
//           style={{
//             transform: active
//               ? 'rotateX(var(--rotate-x)) rotateY(var(--rotate-y)) scale(1.035)'
//               : 'rotateX(0deg) rotateY(0deg) scale(1)',
//           }}
//         >
//           <img
//             src={source}
//             alt="Ảnh trong bài viết"
//             loading="lazy"
//             className="block h-auto w-full object-cover"
//           />

//           {/* Holographic reflection */}
//           {/* <div
//             className="
//               pointer-events-none absolute inset-0
//               opacity-0 transition-opacity duration-300
//               group-hover:opacity-100
//               motion-reduce:transition-none
//             "
//             style={{
//               background: `
//                 radial-gradient(
//                   circle at var(--pointer-x) var(--pointer-y),
//                   rgba(255,255,255,0.55),
//                   rgba(100,180,255,0.2) 25%,
//                   rgba(190,100,255,0.18) 45%,
//                   transparent 70%
//                 )
//               `,
//               mixBlendMode: 'screen',
//             }}
//           /> */}

//           {/* Rainbow foil */}
//           <div
//             className="
//               pointer-events-none absolute inset-0
//               opacity-0 transition-opacity duration-500
//               group-hover:opacity-40
//             "
//             style={{
//               background: `
//                 linear-gradient(
//                   125deg,
//                   transparent,
//                   rgba(255,80,180,0.4),
//                   rgba(80,220,255,0.35),
//                   rgba(180,100,255,0.4),
//                   transparent
//                 )
//               `,
//               mixBlendMode: 'color-dodge',
//             }}
//           />

//           {/* Glass border */}
//           <div
//             className="
//               pointer-events-none absolute inset-0
//               rounded-xl border border-white/10
//               transition-all duration-300
//               group-hover:border-white/40
//               group-hover:shadow-[inset_0_0_25px_rgba(255,255,255,0.15)]
//             "
//           />
//         </div>
//       ) : (
//         <div
//           className="
//             aspect-[4/5] w-full animate-pulse
//             rounded-xl bg-neutral-800
//           "
//           aria-label="Đang tải ảnh"
//         />
//       )}
//     </div>
//   )
// }

// export function ImageFilePreview({ file }: { file: File }) {
//   const [source, setSource] = useState('')

//   useEffect(() => {
//     const objectUrl = URL.createObjectURL(file)
//     setSource(objectUrl)

//     return () => URL.revokeObjectURL(objectUrl)
//   }, [file])

//   return source ? (
//     <img
//       src={source}
//       alt={file.name}
//       className="h-auto w-full rounded-lg object-contain"
//     />
//   ) : null
// }

import { useEffect, useRef, useState } from 'react'
import { API } from '@/lib/api'

interface PostImageProps {
  postId: string
  imageId: string
  token: string
}

export function PostImage({ postId, imageId, token }: PostImageProps) {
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
          <img src={source} alt="Ảnh trong bài viết" className="block h-auto w-full object-cover" />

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
