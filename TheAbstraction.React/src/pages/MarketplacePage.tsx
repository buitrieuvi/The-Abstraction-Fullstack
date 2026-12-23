import { Link, useSearchParams } from 'react-router'
import { useQuery } from '@tanstack/react-query'
import { FiImage, FiPlus } from 'react-icons/fi'
import { Button } from '@/components/ui/button'
import { useMemo } from 'react'
import { CATEGORY_KEY, PRODUCT_KEY, type Category, type Product, type Session } from '@/features/marketplace/types'
import { api } from '@/features/marketplace/api'
import { attribute } from '@/features/marketplace/utils'
import { ProductCard } from '@/features/marketplace/components/ProductCard'

export function Marketplace({ session, apiBaseUrl }: { session: Session; apiBaseUrl: string }) {
  const [params, setParams] = useSearchParams()
  const search = (params.get('q') || '').trim().toLocaleLowerCase('vi')
  const categoryId = params.get('category') || ''
  const products = useQuery({ queryKey: [...PRODUCT_KEY, session.userId], queryFn: () => api<Product[]>(apiBaseUrl, '/products', session.token), staleTime: 30_000 })
  const categories = useQuery({ queryKey: CATEGORY_KEY, queryFn: () => api<Category[]>(apiBaseUrl, '/categories', session.token), staleTime: 300_000 })
  const shown = useMemo(() => (products.data || []).filter((product) => {
    const variant = product.variants?.[0]
    const content = `${product.name} ${product.description} ${product.categoryName} ${variant?.sku || ''} ${attribute(variant, 'location')}`.toLocaleLowerCase('vi')
    return (!categoryId || product.categoryId === categoryId) && (!search || content.includes(search))
  }), [products.data, categoryId, search])
  const setCategory = (value: string) => setParams((current) => {
    const next = new URLSearchParams(current)
    if (value) next.set('category', value)
    else next.delete('category')
    return next
  }, { replace: true })

  return <section className="marketplace-page">
    <div className="marketplace-section-heading"><div><span className="section-label">CHỢ RAO VẶT</span><h2>{search ? `Kết quả cho “${params.get('q')}”` : 'Khám phá món đồ mới'}</h2></div>{products.data && <span className="marketplace-result-count">{shown.length} sản phẩm</span>}</div>
    <div className="marketplace-categories"><button className={!categoryId ? 'selected' : ''} onClick={() => setCategory('')}>Tất cả</button>{(categories.data || []).map((category) => <button key={category.id} className={categoryId === category.id ? 'selected' : ''} onClick={() => setCategory(category.id)}>{category.name}</button>)}</div>
    {products.isPending && <div className="marketplace-state"><span className="loading-ring"/><p>Đang tải sản phẩm...</p></div>}
    {products.isError && <div className="marketplace-error"><h2>Không tải được danh sách sản phẩm</h2><p>{products.error.message}</p><Button variant="outline" onClick={() => void products.refetch()}>Thử lại</Button></div>}
    {!products.isPending && !products.isError && shown.length > 0 && <div className="product-grid product-masonry">{shown.map((product, index) => <ProductCard key={product.id} product={product} index={index}/>)}</div>}
    {!products.isPending && !products.isError && shown.length === 0 && <div className="marketplace-empty"><FiImage/><h2>{search || categoryId ? 'Không tìm thấy sản phẩm phù hợp' : 'Chưa có sản phẩm được đăng'}</h2><p>{search || categoryId ? 'Thử từ khóa hoặc danh mục khác.' : 'Hãy là người đầu tiên đăng bán trong khu chợ.'}</p><Link className="primary-link" to="/products/new"><FiPlus/> Đăng sản phẩm</Link></div>}
  </section>
}
