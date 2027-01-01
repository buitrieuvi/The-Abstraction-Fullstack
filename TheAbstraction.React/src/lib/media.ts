import { API } from '@/lib/api'
import { SELF_AVATAR } from '@/lib/constants'
import type { Product } from '@/features/marketplace/types'
import { attribute } from '@/features/marketplace/utils'
import type { UserProfile } from '@/features/profile/types'

export const ALLOWED_IMAGE_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
]

export const MAX_IMAGE_SIZE = 5 * 1024 * 1024
export const MAX_PRODUCT_IMAGES = 10

export function validateImageFile(file: File): string | null {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type))
    return 'Chỉ hỗ trợ JPG, PNG, WEBP và GIF.'
  if (file.size === 0 || file.size > MAX_IMAGE_SIZE)
    return 'Mỗi ảnh có dung lượng tối đa 5 MB.'
  return null
}

export function resolveMediaUrl(url?: string | null): string {
  if (!url) return ''
  if (url.startsWith('/api/v1/'))
    return `${API}${url.slice('/api/v1'.length)}`
  return url
}

export function productImageUrl(productId: string, imageId: string): string {
  return `${API}/products/${encodeURIComponent(productId)}/images/${encodeURIComponent(imageId)}`
}

export function resolveProductImage(product: Product): string {
  if (product.imageIds?.length)
    return productImageUrl(product.id, product.imageIds[0])
  return resolveMediaUrl(attribute(product.variants?.[0], 'imageUrl'))
}

export function profileAvatarUrl(userId: string, imageId: string): string {
  return `${API}/users/${encodeURIComponent(userId)}/profile/avatar?v=${encodeURIComponent(imageId)}`
}

export function profileCoverUrl(userId: string, imageId: string): string {
  return `${API}/users/${encodeURIComponent(userId)}/profile/cover?v=${encodeURIComponent(imageId)}`
}

export function resolveAvatarUrl(profile: UserProfile, userId: string): string {
  if (profile.avatarImageId)
    return profileAvatarUrl(userId, profile.avatarImageId)
  return resolveMediaUrl(profile.avatarUrl) || SELF_AVATAR
}

export function resolveCoverUrl(profile: UserProfile, userId: string): string {
  if (profile.coverImageId)
    return profileCoverUrl(userId, profile.coverImageId)
  return resolveMediaUrl(profile.coverImageUrl)
}
