import { useState } from 'react'
import { Link } from 'react-router'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { FiCheck, FiEdit2, FiImage, FiPlus, FiTrash2 } from 'react-icons/fi'
import { Button } from '@/components/ui/button'
import { CATEGORY_KEY, PRODUCT_KEY, type Category, type Product, type Session } from '@/features/marketplace/types'
import { api, deleteProductImage, uploadProductImages } from '@/features/marketplace/api'
import { attribute, money } from '@/features/marketplace/utils'
import { resolveProductImage } from '@/lib/media'
import { ProductImagePicker } from './ProductImagePicker'

export function MyProducts({ session, apiBaseUrl }: { session: Session; apiBaseUrl: string }) {
  const client = useQueryClient()
  const query = useQuery({ queryKey: [...PRODUCT_KEY, 'mine', session.userId], queryFn: () => api<Product[]>(apiBaseUrl, '/products/mine', session.token) })
  const [editing, setEditing] = useState<Product | null>(null)
  const remove = useMutation({
    mutationFn: (id: string) => api<void>(apiBaseUrl, `/products/${encodeURIComponent(id)}`, session.token, { method: 'DELETE' }),
    onSuccess: async () => { await Promise.all([client.invalidateQueries({ queryKey: PRODUCT_KEY }), client.invalidateQueries({ queryKey: [...PRODUCT_KEY, 'mine', session.userId] })]) },
  })
  if (editing) return <section className="my-products"><div className="my-products-heading"><div><span className="section-label">QUẢN LÝ TIN RAO</span><h2>Sửa sản phẩm</h2></div><Button variant="outline" onClick={() => setEditing(null)}>Đóng</Button></div><EditProduct product={editing} session={session} apiBaseUrl={apiBaseUrl} onSaved={() => setEditing(null)}/></section>
  return <section className="my-products"><div className="my-products-heading"><div><span className="section-label">GIAN HÀNG CỦA BẠN</span><h2>Tin rao của tôi</h2></div><Link className="primary-link" to="/products/new"><FiPlus/> Đăng sản phẩm</Link></div>
    {query.isPending && <p className="my-products-state">Đang tải sản phẩm…</p>}
    {query.isError && <div className="my-products-state my-products-error"><p>{query.error.message}</p><Button variant="outline" onClick={() => void query.refetch()}>Thử lại</Button></div>}
    {remove.isError && <p className="listing-error" role="alert">{remove.error.message}</p>}
    {!query.isPending && !query.isError && !query.data?.length && <p className="my-products-state">Bạn chưa đăng sản phẩm nào.</p>}
    {!!query.data?.length && <div className="my-products-list">{query.data.map(product => { const variant = product.variants?.[0]; const image = resolveProductImage(product); return <article className="my-product-row" key={product.id}><Link to={`/products/${product.id}`} className="my-product-image">{image ? <img src={image} alt=""/> : <FiImage/>}</Link><div className="my-product-info"><b>{product.name}</b><span>{product.categoryName} · {variant ? money(variant.price) : 'Chưa có giá'} · Còn {variant?.stock ?? 0}</span></div><div className="my-product-actions"><Button variant="outline" onClick={() => setEditing(product)}><FiEdit2/> Sửa</Button><Button variant="outline" disabled={remove.isPending} onClick={() => { if (window.confirm(`Xóa sản phẩm “${product.name}”?`)) remove.mutate(product.id) }}><FiTrash2/> Xóa</Button></div></article> })}</div>}
  </section>
}

export function EditProduct({ product, session, apiBaseUrl, onSaved }: { product: Product; session: Session; apiBaseUrl: string; onSaved: () => void }) {
  const client = useQueryClient()
  const [error, setError] = useState('')
  const [files, setFiles] = useState<File[]>([])
  const [existingImageIds, setExistingImageIds] = useState<string[]>(product.imageIds ?? [])
  const [deletingImageId, setDeletingImageId] = useState<string | null>(null)
  const categories = useQuery({ queryKey: CATEGORY_KEY, queryFn: () => api<Category[]>(apiBaseUrl, '/categories', session.token) })
  const variant = product.variants?.[0]
  const legacyImageUrl = attribute(variant, 'imageUrl')
  const refreshProducts = () => Promise.all([
    client.invalidateQueries({ queryKey: PRODUCT_KEY }),
    client.invalidateQueries({ queryKey: [...PRODUCT_KEY, 'mine', session.userId] }),
  ])
  const removeImage = useMutation({
    mutationFn: (imageId: string) => deleteProductImage(apiBaseUrl, product.id, imageId, session.token),
    onMutate: (imageId) => setDeletingImageId(imageId),
    onSuccess: async (_, imageId) => {
      setExistingImageIds((current) => current.filter((id) => id !== imageId))
      await refreshProducts()
    },
    onError: (cause) => setError(cause instanceof Error ? cause.message : 'Không thể xóa ảnh.'),
    onSettled: () => setDeletingImageId(null),
  })
  const save = useMutation({
    mutationFn: async (payload: unknown) => {
      const updated = await api<Product>(apiBaseUrl, `/products/${encodeURIComponent(product.id)}`, session.token, { method: 'PUT', body: JSON.stringify(payload) })
      if (files.length > 0)
        return await uploadProductImages(apiBaseUrl, product.id, session.token, files)
      return updated
    },
    onSuccess: async () => { await refreshProducts(); onSaved() },
    onError: cause => setError(cause instanceof Error ? cause.message : 'Không thể lưu sản phẩm.'),
  })
  return <form className="listing-form" onSubmit={event => { event.preventDefault(); setError(''); const data = new FormData(event.currentTarget); const attributes: Record<string, string> = { condition: String(data.get('condition') || ''), location: String(data.get('location') || '').trim() }; if (existingImageIds.length === 0 && files.length === 0 && legacyImageUrl) attributes.imageUrl = legacyImageUrl; save.mutate({ name: String(data.get('name') || '').trim(), description: String(data.get('description') || '').trim(), categoryId: String(data.get('categoryId') || ''), variants: [{ sku: String(data.get('sku') || '').trim(), price: Number(data.get('price')), stock: Number(data.get('stock')), attributes }] }) }}>
    <div className="listing-fields"><ProductImagePicker productId={product.id} existingImageIds={existingImageIds} legacyImageUrl={legacyImageUrl} files={files} onFilesChange={setFiles} onDeleteExisting={(imageId) => removeImage.mutate(imageId)} deletingImageId={deletingImageId} onError={setError} /><label>Tên sản phẩm<input name="name" required maxLength={120} defaultValue={product.name}/></label><label>Danh mục<select name="categoryId" required defaultValue={product.categoryId}>{(categories.data || []).map(category => <option key={category.id} value={category.id}>{category.name}</option>)}</select></label><label className="listing-wide">Mô tả<textarea name="description" rows={4} maxLength={2000} defaultValue={product.description}/></label><label>Giá bán (VND)<input name="price" type="number" min="0" required defaultValue={variant?.price ?? 0}/></label><label>Số lượng<input name="stock" type="number" min="0" required defaultValue={variant?.stock ?? 0}/></label><label>Mã SKU<input name="sku" required maxLength={64} defaultValue={variant?.sku || ''}/></label><label>Tình trạng<select name="condition" defaultValue={attribute(variant, 'condition') || 'Đã qua sử dụng'}><option>Đã qua sử dụng</option><option>Mới</option><option>Như mới</option></select></label><label className="listing-wide">Khu vực<input name="location" maxLength={120} defaultValue={attribute(variant, 'location')}/></label></div>
    {(categories.isError || error) && <p className="listing-error" role="alert">{error || categories.error?.message}</p>}<div className="listing-actions"><span>Cập nhật thông tin tin rao của bạn.</span><Button type="submit" disabled={save.isPending || categories.isPending}><FiCheck/>{save.isPending ? 'Đang lưu…' : 'Lưu thay đổi'}</Button></div>
  </form>
}
