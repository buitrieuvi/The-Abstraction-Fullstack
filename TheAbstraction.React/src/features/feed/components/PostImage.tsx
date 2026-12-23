import { useEffect, useState } from 'react'
import { API } from '@/lib/api'

export function PostImage({ postId, imageId, token }: { postId: string; imageId: string; token: string }) {
  const [source, setSource] = useState('')
  useEffect(() => {
    const abort = new AbortController()
    let objectUrl = ''
    void fetch(`${API}/social/posts/${encodeURIComponent(postId)}/images/${encodeURIComponent(imageId)}`, { headers: { Authorization: `Bearer ${token}` }, signal: abort.signal })
      .then((response) => { if (!response.ok) throw new Error('Unable to load image'); return response.blob() })
      .then((blob) => { objectUrl = URL.createObjectURL(blob); setSource(objectUrl) })
      .catch(() => undefined)
    return () => { abort.abort(); if (objectUrl) URL.revokeObjectURL(objectUrl) }
  }, [imageId, postId, token])
  return source ? <img src={source} alt="Ảnh trong bài viết" loading="lazy"/> : <span className="post-image-loading" aria-label="Đang tải ảnh"/>
}

export function ImageFilePreview({ file }: { file: File }) {
  const [source, setSource] = useState('')
  useEffect(() => {
    const objectUrl = URL.createObjectURL(file)
    setSource(objectUrl)
    return () => URL.revokeObjectURL(objectUrl)
  }, [file])
  return source ? <img src={source} alt={file.name}/> : null
}
