import { type Variant } from '@/features/marketplace/types'

export function attribute(variant: Variant | undefined, name: string) {
  const value = variant?.attributes?.[name]
  return typeof value === 'string' ? value : ''
}

export function money(value: number) {
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND', maximumFractionDigits: 0 }).format(value)
}
