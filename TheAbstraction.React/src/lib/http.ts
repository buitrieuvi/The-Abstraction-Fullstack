import { API } from '@/lib/api'

export async function request<T>(url: string, init: RequestInit = {}, token?: string): Promise<T> {
  const headers = new Headers(init.headers)
  if (token) headers.set('Authorization', `Bearer ${token}`)
  if (init.body && !(init.body instanceof FormData) && !headers.has('Content-Type')) headers.set('Content-Type', 'application/json')
  let res: Response
  try {
    res = await fetch(url, { ...init, headers })
  } catch (error) {
    if (init.signal?.aborted) throw error
    throw new Error(`Không kết nối được máy chủ tại ${API}. Hãy kiểm tra API đang chạy.`, { cause: error })
  }
  if (!res.ok) {
    if (res.status === 401 && token) window.dispatchEvent(new Event('auth:expired'))
    const body = await res.json().catch(() => null)
    const errors = body?.errors ? Object.values(body.errors).flat().join(' ') : ''
    throw new Error(errors || body?.message || body?.detail || body?.title || body?.error || `Yêu cầu thất bại (${res.status}).`)
  }
  return (res.status === 204 ? undefined : await res.json()) as T
}
