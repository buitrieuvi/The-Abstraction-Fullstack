import { request } from '@/lib/http'

export const API = (import.meta.env.VITE_API_URL || '/api/v1').replace(/\/$/, '')

export const socialRequest = <T>(path: string, token: string, init?: RequestInit) =>
  request<T>(`${API}${path}`, init, token)
