import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { FiArrowLeft, FiPlus } from 'react-icons/fi'
import { Button } from '@/components/ui/button'
import { CATEGORY_KEY, PRODUCT_KEY, type Category, type Product, type Session } from '@/features/marketplace/types'
import { api, uploadProductImages } from '@/features/marketplace/api'
import { ProductImagePicker } from '@/features/marketplace/components/ProductImagePicker'

export function CreateProduct({ session, apiBaseUrl }: { session: Session; apiBaseUrl: string }) {
  const navigate = useNavigate()
  const client = useQueryClient()
  const [error, setError] = useState('')
  const [files, setFiles] = useState<File[]>([])
  const categories = useQuery({ queryKey: CATEGORY_KEY, queryFn: () => api<Category[]>(apiBaseUrl, '/categories', session.token) })
  const create = useMutation({
    mutationFn: async (payload: unknown) => {
      const product = await api<Product>(apiBaseUrl, '/products', session.token, { method: 'POST', body: JSON.stringify(payload) })
      if (files.length > 0)
        return await uploadProductImages(apiBaseUrl, product.id, session.token, files)
      return product
    },
    onSuccess: async (product) => { await client.invalidateQueries({ queryKey: PRODUCT_KEY }); navigate(`/products/${product.id}`) },
    onError: (cause) => setError(cause instanceof Error ? cause.message : 'Không thể đăng sản phẩm.'),
  })
  return <section className="listing-page"><Link to="/" className="back-link"><FiArrowLeft/> Quay lại chợ</Link><div className="listing-heading"><span className="section-label">ĐĂNG BÁN TRONG CỘNG ĐỒNG</span><h1 className="page-title">Đăng món đồ <em>của bạn.</em></h1><p className="route-subtitle">Sản phẩm được lưu bằng hệ thống quản lý sản phẩm của cửa hàng.</p></div>
    <form className="listing-form" onSubmit={(event) => {
      event.preventDefault(); setError('')
      const data = new FormData(event.currentTarget)
      create.mutate({ name: String(data.get('name') || '').trim(), description: String(data.get('description') || '').trim(), categoryId: String(data.get('categoryId') || ''), variants: [{ sku: String(data.get('sku') || '').trim(), price: Number(data.get('price')), stock: Number(data.get('stock')), attributes: { condition: String(data.get('condition') || ''), location: String(data.get('location') || '').trim() } }] })
    }}>
      <div className="listing-fields">
        <ProductImagePicker files={files} onFilesChange={setFiles} onError={setError} />
        <label>Tên sản phẩm<input name="name" required maxLength={120} placeholder="Ví dụ: Bàn làm việc gỗ sồi"/></label>
        <label>Danh mục<select name="categoryId" required defaultValue="" disabled={categories.isPending}><option value="" disabled>Chọn danh mục</option>{(categories.data || []).map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
        <label className="listing-wide">Mô tả<textarea name="description" rows={4} maxLength={5000} placeholder="Tình trạng, kích thước và thông tin người mua cần biết"/></label>
        <label>Giá bán (VND)<input name="price" type="number" min="0" step="1000" required placeholder="250000"/></label>
        <label>Số lượng<input name="stock" type="number" min="0" required defaultValue="1"/></label>
        <label>Mã SKU<input name="sku" required maxLength={64} placeholder="BAN-GO-001"/></label>
        <label>Tình trạng<select name="condition" defaultValue="Đã qua sử dụng"><option>Đã qua sử dụng</option><option>Mới</option><option>Như mới</option></select></label>
        <label className="listing-wide">Khu vực<input name="location" maxLength={120} placeholder="Quận, thành phố"/></label>
      </div>
      {categories.isError && <p className="listing-error">Không tải được danh mục: {categories.error.message}</p>}{error && <p className="listing-error" role="alert">{error}</p>}
      <div className="listing-actions"><span>Giá, số lượng, SKU và thông tin rao bán được lưu theo biến thể.</span><Button type="submit" disabled={create.isPending || categories.isPending || !(categories.data?.length)}><FiPlus/>{create.isPending ? 'Đang đăng...' : 'Đăng sản phẩm'}</Button></div>
    </form>
  </section>
}
