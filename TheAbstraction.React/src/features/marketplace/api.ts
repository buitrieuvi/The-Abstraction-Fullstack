import { request } from '@/lib/http'

export const api = <T>(baseUrl: string, path: string, token: string, init?: RequestInit) =>
  request<T>(`${baseUrl}${path}`, init, token)
