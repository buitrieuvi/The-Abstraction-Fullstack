import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { useQuery } from '@tanstack/react-query'
import { FiArrowLeft, FiImage, FiMessageCircle } from 'react-icons/fi'
import { PRODUCT_KEY, type Product, type Session } from '@/features/marketplace/types'
import { api } from '@/features/marketplace/api'
import { attribute, money } from '@/features/marketplace/utils'
import { productImageUrl, resolveProductImage } from '@/lib/media'

export function ProductDetails({ session, apiBaseUrl }: { session: Session; apiBaseUrl: string }) {
  const { productId = '' } = useParams()
  const [activeImage, setActiveImage] = useState('')
  const query = useQuery({ queryKey: [...PRODUCT_KEY, productId], queryFn: () => api<Product>(apiBaseUrl, `/products/${encodeURIComponent(productId)}`, session.token) })
  useEffect(() => { setActiveImage('') }, [productId])
  if (query.isPending) return <div className="marketplace-state"><span className="loading-ring"/><p>Đang tải sản phẩm...</p></div>
  if (query.isError) return <div className="marketplace-error"><h2>Không tải được sản phẩm</h2><p>{query.error.message}</p><Link className="primary-link" to="/">Về chợ rao vặt</Link></div>
  const product = query.data
  const variant = product.variants?.[0]
  const imageIds = product.imageIds ?? []
  const primaryImage = activeImage || resolveProductImage(product)
  return <section className="product-detail-page"><Link to="/" className="back-link"><FiArrowLeft/> Tất cả sản phẩm</Link><article className="product-detail">
    <div className="flex flex-col gap-3">
      <div className={`product-detail-image product-image-${product.name.length % 5}`}>{primaryImage ? <img src={primaryImage} alt={product.name}/> : <span className="product-placeholder-mark"><FiImage/></span>}</div>
      {imageIds.length > 1 && (
        <div className="flex flex-wrap gap-2">
          {imageIds.map((imageId) => {
            const url = productImageUrl(product.id, imageId)
            const selected = url === primaryImage
            return (
              <button
                key={imageId}
                type="button"
                onClick={() => setActiveImage(url)}
                className={`size-16 overflow-hidden rounded-lg border ${selected ? 'border-primary' : 'border-border opacity-75 hover:opacity-100'}`}
              >
                <img src={url} alt="" className="size-full object-cover" />
              </button>
            )
          })}
        </div>
      )}
    </div>
    <div className="product-detail-copy"><span className="product-category-tag static">{product.categoryName}</span><h1>{product.name}</h1>{(product.ownerName || product.ownerUserName) && <p className="product-owner">Người đăng: {product.ownerName || `@${product.ownerUserName}`}</p>}<strong className="product-detail-price">{variant ? money(variant.price) : 'Liên hệ người bán'}</strong><p className="product-detail-description">{product.description || 'Người bán chưa thêm mô tả.'}</p>
      <dl className="product-facts"><div><dt>Tình trạng</dt><dd>{attribute(variant, 'condition') || 'Chưa cung cấp'}</dd></div><div><dt>Khu vực</dt><dd>{attribute(variant, 'location') || 'Chưa cung cấp'}</dd></div><div><dt>Số lượng</dt><dd>{variant?.stock ?? 0}</dd></div><div><dt>Mã sản phẩm</dt><dd>{variant?.sku || '—'}</dd></div></dl>
      <div className="product-contact-note"><FiMessageCircle/><span><b>Thông tin rao bán</b><small>Giá bán, tồn kho, tình trạng và khu vực do người đăng cung cấp.</small></span></div>
    </div>
  </article></section>
}
