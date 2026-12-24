import { API } from '@/lib/api'
import { request } from '@/lib/http'

export const authRequest = <T>(path: string, body: Record<string, unknown>) =>
  request<T>(`${API}${path}`, { method: 'POST', body: JSON.stringify(body) })
