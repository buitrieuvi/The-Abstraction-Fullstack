import { useState } from 'react'
import { Link } from 'react-router'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { FiEdit2, FiPlus, FiTrash2 } from 'react-icons/fi'
import { socialRequest } from '@/lib/api'
import { useAuth } from '@/features/auth/context'

export function AdminDatabasePage() {
  const session = useAuth()
  const client = useQueryClient()
  const [selectedTable, setSelectedTable] = useState('')
  const [formValues, setFormValues] = useState<Record<string, string>>({})
  const [editingId, setEditingId] = useState<string | null>(null)
  const tables = useQuery({ queryKey: ['admin', 'database', 'tables'], queryFn: () => socialRequest<AdminDbTable[]>('/admin/database/tables', session.token) })
  const contents = useQuery({ queryKey: ['admin', 'database', selectedTable], queryFn: () => socialRequest<AdminDbRows>(`/admin/database/${encodeURIComponent(selectedTable)}`, session.token), enabled: Boolean(selectedTable) })
  const refresh = async () => {
    await client.invalidateQueries({ queryKey: ['admin', 'database', selectedTable] })
    await client.invalidateQueries({ queryKey: ['admin', 'database', 'tables'] })
  }
  const save = useMutation({ mutationFn: () => socialRequest<void>(editingId ? `/admin/database/${encodeURIComponent(selectedTable)}/${encodeURIComponent(editingId)}` : `/admin/database/${encodeURIComponent(selectedTable)}`, session.token, { method: editingId ? 'PUT' : 'POST', body: JSON.stringify(formValues) }), onSuccess: () => { setEditingId(null); setFormValues({}); void refresh() } })
  const remove = useMutation({ mutationFn: (id: string) => socialRequest<void>(`/admin/database/${encodeURIComponent(selectedTable)}/${encodeURIComponent(id)}`, session.token, { method: 'DELETE' }), onSuccess: () => void refresh() })
  const beginEdit = (row: Record<string, string | number | null>) => {
    setEditingId(String(row.Id))
    setFormValues(Object.fromEntries((contents.data?.editableColumns ?? []).map((column) => [column, String(row[column] ?? '')])))
  }
  const closeForm = () => { setEditingId(null); setFormValues({}) }

  return <section className="admin-page">
    <header className="admin-heading"><div><span className="section-label">ADMIN / DATABASE</span><h1 className="page-title">Database</h1><p className="route-subtitle">Xem và quản lý dữ liệu nghiệp vụ.</p></div><Link className="admin-database-link" to="/admin">Quản lý người dùng</Link></header>
    {tables.isError ? <div className="admin-denied"><h2>Không thể tải database</h2><p>{tables.error.message}</p></div> : <>
      <section className="admin-card db-browser"><div className="db-toolbar"><label>Bảng dữ liệu<select value={selectedTable} onChange={(event) => { setSelectedTable(event.target.value); closeForm() }}><option value="">Chọn bảng</option>{tables.data?.map((table) => <option key={table.name} value={table.name}>{table.name} · {table.count}</option>)}</select></label>{selectedTable && <button className="db-add-button" onClick={() => { setEditingId(null); setFormValues(Object.fromEntries((contents.data?.editableColumns ?? []).map((column) => [column, '']))) }}><FiPlus/> Thêm bản ghi</button>}</div>
        {selectedTable && <><p className="db-count">{contents.data?.rows.length ?? 0} bản ghi hiển thị · giới hạn 100 dòng</p>{save.isError && <p className="timeline-error" role="alert">{save.error.message}</p>}{remove.isError && <p className="timeline-error" role="alert">{remove.error.message}</p>}
          {editingId !== null || Object.keys(formValues).length > 0 ? <form className="db-edit-form" onSubmit={(event) => { event.preventDefault(); save.mutate() }}><h2>{editingId ? 'Sửa bản ghi' : 'Thêm bản ghi'}</h2><div className="db-edit-fields">{contents.data?.editableColumns.map((column) => <label key={column}>{column}<textarea rows={column === 'Content' || column === 'Description' || column === 'DynamicAttributes' ? 3 : 1} required value={formValues[column] ?? ''} onChange={(event) => setFormValues((current) => ({ ...current, [column]: event.target.value }))}/></label>)}</div><div className="db-form-actions"><button type="submit" disabled={save.isPending}>Lưu</button><button type="button" onClick={closeForm}>Hủy</button></div></form> : null}
          <div className="admin-table-wrap"><table className="admin-table db-table"><thead><tr>{['Id', ...(contents.data?.editableColumns ?? []), 'CreatedDate', ''].map((column, index) => <th key={`${column}-${index}`}>{column}</th>)}</tr></thead><tbody>{contents.data?.rows.map((row) => <tr key={String(row.Id)}><td className="db-id" title={String(row.Id)}>{String(row.Id).slice(0, 8)}…</td>{contents.data?.editableColumns.map((column) => <td key={column} title={String(row[column] ?? '')}>{String(row[column] ?? '—').slice(0, 100)}</td>)}<td>{row.CreatedDate ? new Date(String(row.CreatedDate)).toLocaleDateString() : '—'}</td><td><div className="admin-actions"><button aria-label="Sửa bản ghi" onClick={() => beginEdit(row)}><FiEdit2/></button><button className="danger" aria-label="Xóa bản ghi" onClick={() => window.confirm('Xóa bản ghi này?') && remove.mutate(String(row.Id))}><FiTrash2/></button></div></td></tr>)}</tbody></table>{contents.isPending && <p className="friends-empty">Đang tải dữ liệu…</p>}{contents.data?.rows.length === 0 && <p className="friends-empty">Bảng này chưa có bản ghi.</p>}</div>
        </>}
      </section>
    </>}
  </section>
}

export type AdminDbTable = { name: string; count: number; editableColumns: string[] }

export type AdminDbRows = { name: string; editableColumns: string[]; rows: Array<Record<string, string | number | null>> }
