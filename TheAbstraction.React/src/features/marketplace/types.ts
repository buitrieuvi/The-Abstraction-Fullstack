
export type Session = { userId: string; token: string }

export type Category = { id: string; name: string }

export type Variant = { id: string; sku: string; price: number; stock: number; attributes: Record<string, unknown> }

export type Product = { id: string; name: string; description: string; categoryId: string; categoryName: string; createdDate: string; ownerId?: string | null; ownerName?: string | null; ownerUserName?: string | null; imageIds?: string[]; variants: Variant[] }

export const PRODUCT_KEY = ['marketplace', 'products']

export const CATEGORY_KEY = ['marketplace', 'categories']
