import { Link } from 'react-router'
import { FiSettings } from 'react-icons/fi'

export function AdminAccessDenied() {
  return <main className="admin-access-denied"><div><FiSettings/><h1>Quyền truy cập bị từ chối</h1><p>Khu vực này chỉ dành cho tài khoản có role admin.</p><Link to="/admin/login">Đăng nhập tài khoản admin</Link><Link to="/">Về trang người dùng</Link></div></main>
}
