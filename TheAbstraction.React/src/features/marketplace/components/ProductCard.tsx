import { Link } from 'react-router'
import { FiArrowUpRight, FiImage } from 'react-icons/fi'
import { type Product } from '@/features/marketplace/types'
import { attribute, money } from '@/features/marketplace/utils'

export function ProductCard({ product, index }: { product: Product; index: number }) {
  const variant = product.variants?.[0]
  const image = attribute(variant, 'imageUrl')
  return <Link to={`/products/${product.id}`} className="product-card" style={{ animationDelay: `${Math.min(index * 25, 200)}ms` }}>
    <div className={`product-image product-image-${index % 5}`}>{image ? <img src={image} alt={product.name} loading={index > 5 ? 'lazy' : 'eager'}/> : <span className="product-placeholder-mark"><FiImage/></span>}<span className="product-category-tag">{product.categoryName || 'Sản phẩm'}</span>{attribute(variant, 'condition') && <span className="product-condition">{attribute(variant, 'condition')}</span>}</div>
    <div className="product-card-body"><div className="product-card-top"><h3>{product.name}</h3><span className="product-arrow"><FiArrowUpRight/></span></div><p>{product.description || 'Người bán chưa thêm mô tả.'}</p><div className="product-card-meta"><strong>{variant ? money(variant.price) : 'Liên hệ người bán'}</strong><span>{variant?.stock ? `Còn ${variant.stock}` : 'Hết hàng'}</span></div><div className="product-card-footer"><span>{product.ownerName || product.ownerUserName || 'Người đăng'}</span><span>{attribute(variant, 'location') || 'Chưa có vị trí'}</span></div></div>
  </Link>
}
