import { API } from '@/lib/api'

export async function authRequest<T>(path: string, body: Record<string, unknown>): Promise<T> {
  let response: Response
  try {
    response = await fetch(`${API}${path}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
  } catch {
    throw new Error(`Không kết nối được máy chủ tại ${API}. Hãy kiểm tra API đang chạy.`)
  }
  if (!response.ok) {
    const result = await response.json().catch(() => null)
    const errors = result?.errors ? Object.values(result.errors).flat().join(' ') : ''
    throw new Error(result?.message || result?.title || result?.detail || errors || `Yêu cầu thất bại (${response.status}).`)
  }
  if (response.status === 204) return undefined as T
  return response.json() as Promise<T>
}
