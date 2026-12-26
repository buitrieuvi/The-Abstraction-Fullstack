import { useState } from 'react'
import { Link } from 'react-router'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { FiEdit2, FiPlus, FiSettings, FiTrash2 } from 'react-icons/fi'
import { socialRequest } from '@/lib/api'
import { useAuth } from '@/features/auth/context'

export function AdminPage() {
  const session = useAuth()
  const client = useQueryClient()
  const [fullName, setFullName] = useState('')
  const [userName, setUserName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const users = useQuery({ queryKey: ['admin', 'users'], queryFn: () => socialRequest<AdminUser[]>('/users', session.token) })
  const refresh = () => client.invalidateQueries({ queryKey: ['admin', 'users'] })
  const create = useMutation({ mutationFn: () => socialRequest('/users', session.token, { method: 'POST', body: JSON.stringify({ fullName, userName, email, password, confirmationPassword: password }) }), onSuccess: () => { setFullName(''); setUserName(''); setEmail(''); setPassword(''); void refresh() } })
  const deleteUser = useMutation({ mutationFn: (id: string) => socialRequest<void>(`/users/${encodeURIComponent(id)}`, session.token, { method: 'DELETE' }), onSuccess: () => void refresh() })
  const changeAdmin = useMutation({ mutationFn: ({ user, grant }: { user: AdminUser; grant: boolean }) => {
    const roles = grant
      ? [...new Set([...user.roles, 'admin'])]
      : user.roles.filter((role) => role.toLowerCase() !== 'admin' && role.toLowerCase() !== 'administrator')
    if (!grant && roles.length === 0) roles.push('user')
    return socialRequest<void>(`/users/${encodeURIComponent(user.id)}/roles`, session.token, { method: 'PUT', body: JSON.stringify({ roles }) })
  }, onSuccess: () => void refresh() })
  const updateUser = useMutation({ mutationFn: (user: AdminUser) => {
    const nextName = window.prompt('Tên hiển thị', user.fullName)
    if (nextName === null) return Promise.resolve()
    const nextEmail = window.prompt('Email', user.email)
    if (nextEmail === null) return Promise.resolve()
    return socialRequest<void>(`/users/${encodeURIComponent(user.id)}`, session.token, { method: 'PUT', body: JSON.stringify({ fullName: nextName.trim(), email: nextEmail.trim(), roles: user.roles }) })
  }, onSuccess: () => void refresh() })

  return <section className="admin-page">
    <header className="admin-heading"><div><span className="section-label">ADMIN</span><h1 className="page-title">Quản lý người dùng</h1></div><Link className="admin-database-link" to="/admin/database"><FiSettings/> Database</Link></header>
    {users.isError ? <div className="admin-denied"><FiSettings/><h2>Không có quyền truy cập</h2><p>{users.error.message}. Đăng nhập bằng tài khoản có role admin để quản lý dữ liệu.</p><Link to="/admin/login">Đăng nhập quản trị viên</Link></div> : <>
      <section className="admin-card"><div className="admin-card-heading"><h2>Tạo tài khoản</h2></div>
        <form className="admin-create-form" onSubmit={(event) => { event.preventDefault(); create.mutate() }}><label>Họ tên<input required value={fullName} onChange={(event) => setFullName(event.target.value)} placeholder="Tên hiển thị"/></label><label>Username<input required minLength={3} value={userName} onChange={(event) => setUserName(event.target.value)} placeholder="username"/></label><label>Email<input required type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="user@email.com"/></label><label>Mật khẩu tạm<input required type="password" minLength={6} value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Ít nhất 6 ký tự"/></label><button disabled={create.isPending}><FiPlus/> Tạo tài khoản</button></form>
        {create.isError && <p className="timeline-error" role="alert">{create.error.message}</p>}{updateUser.isError && <p className="timeline-error" role="alert">{updateUser.error.message}</p>}{deleteUser.isError && <p className="timeline-error" role="alert">{deleteUser.error.message}</p>}
        <div className="admin-card-heading admin-users-heading"><h2>Danh sách người dùng</h2><span>{users.data?.length ?? 0}</span></div><div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>NGƯỜI DÙNG</th><th>EMAIL</th><th>VAI TRÒ</th><th></th></tr></thead><tbody>{users.data?.map((user) => <tr key={user.id}><td><b>{user.fullName}</b><small>@{user.userName}</small></td><td>{user.email}</td><td><div className="admin-role-list">{user.roles.map((role) => <span key={role}>{role}</span>)}</div></td><td><div className="admin-actions"><button title="Sửa" aria-label={`Sửa ${user.userName}`} onClick={() => updateUser.mutate(user)}><FiEdit2/></button><button title={user.roles.some((role) => ['admin', 'administrator'].includes(role.toLowerCase())) ? 'Gỡ quyền admin' : 'Cấp quyền admin'} onClick={() => changeAdmin.mutate({ user, grant: !user.roles.some((role) => ['admin', 'administrator'].includes(role.toLowerCase())) })}>{user.roles.some((role) => ['admin', 'administrator'].includes(role.toLowerCase())) ? 'Gỡ admin' : 'Cấp admin'}</button><button className="danger" title="Xóa" aria-label={`Xóa ${user.userName}`} disabled={user.id === session.userId} onClick={() => window.confirm(`Xóa tài khoản ${user.userName}?`) && deleteUser.mutate(user.id)}><FiTrash2/></button></div></td></tr>)}</tbody></table>{users.isPending && <p className="friends-empty">Đang tải danh sách…</p>}</div>
      </section>
    </>}
  </section>
}

export type AdminUser = { id: string; fullName: string; userName: string; email: string; roles: string[] }
