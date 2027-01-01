import { Link } from 'react-router'
import { FiImage } from 'react-icons/fi'
import { Card } from '@/components/ui/card'
import { type Product } from '@/features/marketplace/types'
import { attribute, money } from '@/features/marketplace/utils'
import { resolveProductImage } from '@/lib/media'

export function ProductCard({ product, index }: { product: Product; index: number }) {
  const variant = product.variants?.[0]
  const image = resolveProductImage(product)
  return <Link to={`/products/${product.id}`} className="rounded-xl focus-visible:outline-2 focus-visible:outline-ring">
    <Card className="h-full gap-0 overflow-hidden border p-0 hover:border-primary">
      <div className="grid aspect-4/3 place-items-center bg-muted">
        {image ? <img src={image} alt="" loading={index > 5 ? 'lazy' : 'eager'} className="size-full object-cover"/> : <FiImage aria-hidden className="size-8 text-muted-foreground"/>}
      </div>
      <div className="grid gap-2 p-3">
        <h3 className="line-clamp-2 font-semibold">{product.name}</h3>
        <strong className="w-fit rounded-md bg-tag px-2 py-0.5 text-black">{variant ? money(variant.price) : 'Liên hệ'}</strong>
        <p className="truncate text-sm text-muted-foreground">{attribute(variant, 'location') || 'Chưa có vị trí'}, {variant?.stock ? `còn ${variant.stock}` : 'hết hàng'}</p>
      </div>
    </Card>
  </Link>
}
