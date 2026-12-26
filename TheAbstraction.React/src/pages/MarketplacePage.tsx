import { Link, useSearchParams } from 'react-router'
import { useQuery } from '@tanstack/react-query'
import { FiPlus } from 'react-icons/fi'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { EmptyState } from '@/components/EmptyState'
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
  const setParam = (key: string, value: string) => setParams((current) => {
    const next = new URLSearchParams(current)
    if (value) next.set(key, value)
    else next.delete(key)
    return next
  }, { replace: true })

  const grid = 'grid grid-cols-2 gap-3 lg:grid-cols-4'
  return <section className="grid gap-5">
    <header className="flex flex-wrap items-center justify-between gap-3">
      <h1 className="text-2xl font-bold">Chợ</h1>
      <Input type="search" aria-label="Tìm sản phẩm" placeholder="Tìm theo tên, mã, khu vực" className="sm:max-w-sm" value={params.get('q') || ''} onChange={(e) => setParam('q', e.target.value)}/>
    </header>
    <div className="flex gap-2 overflow-x-auto pb-1">
      {[{ id: '', name: 'Tất cả' }, ...(categories.data || [])].map((c) => <Button key={c.id} size="sm" variant={categoryId === c.id ? 'default' : 'outline'} aria-pressed={categoryId === c.id} onClick={() => setParam('category', c.id)}>{c.name}</Button>)}
    </div>
    {products.isPending ? <div className={grid} role="status" aria-label="Đang tải">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="aspect-3/4"/>)}</div>
      : products.isError ? <EmptyState title="Không tải được sản phẩm" detail={products.error.message} action={<Button variant="outline" onClick={() => void products.refetch()}>Thử lại</Button>}/>
      : shown.length ? <div className={grid}>{shown.map((p, i) => <ProductCard key={p.id} product={p} index={i}/>)}</div>
      : <EmptyState title="Chưa có sản phẩm phù hợp" detail="Thử từ khóa khác hoặc đăng món đầu tiên." action={<Button asChild><Link to="/products/new"><FiPlus/>Đăng sản phẩm</Link></Button>}/>}
  </section>
}
