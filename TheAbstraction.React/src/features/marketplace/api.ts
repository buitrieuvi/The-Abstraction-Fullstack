import { request } from '@/lib/http'
import type { Product } from './types'

export const api = <T>(baseUrl: string, path: string, token: string, init?: RequestInit) =>
  request<T>(`${baseUrl}${path}`, init, token)

export function uploadProductImages(baseUrl: string, productId: string, token: string, files: File[]) {
  const form = new FormData()
  for (const file of files) form.append('images', file)
  return api<Product>(baseUrl, `/products/${encodeURIComponent(productId)}/images`, token, { method: 'POST', body: form })
}

export function deleteProductImage(baseUrl: string, productId: string, imageId: string, token: string) {
  return api<void>(baseUrl, `/products/${encodeURIComponent(productId)}/images/${encodeURIComponent(imageId)}`, token, { method: 'DELETE' })
}
