import { Navigate, Route, Routes } from 'react-router'
import { FiDatabase, FiHome, FiMessageCircle, FiPlus, FiSettings, FiUser, FiUsers } from 'react-icons/fi'
import { AppShell } from '@/components/layout/AppShell'
import { useAuth } from '@/features/auth/context'
import { API } from '@/lib/api'
import { AdminDatabasePage } from '@/pages/AdminDatabasePage'
import { AdminPage } from '@/pages/AdminPage'
import { CreateProduct } from '@/pages/CreateProductPage'
import { FeedPage } from '@/pages/FeedPage'
import { FriendsChatPage } from '@/pages/FriendsChatPage'
import { Marketplace } from '@/pages/MarketplacePage'
import { ProductDetails } from '@/pages/ProductDetailsPage'
import { ProfilePage } from '@/pages/ProfilePage'

export function SocialRoutes() {
  const session = useAuth()
  const items = [
    { to: '/', label: 'Chợ', icon: FiHome },
    { to: '/feed', label: 'Bản tin', icon: FiMessageCircle },
    { to: '/products/new', label: 'Đăng bán', icon: FiPlus },
    { to: '/friends', label: 'Bạn bè', icon: FiUsers },
    { to: `/profile/${session.userName}`, label: 'Hồ sơ', icon: FiUser },
  ]
  return <AppShell items={items} onSignOut={session.signOut}><Routes>
    <Route path="/" element={<Marketplace session={session} apiBaseUrl={API}/>}/>
    <Route path="/products/new" element={<CreateProduct session={session} apiBaseUrl={API}/>}/>
    <Route path="/products/:productId" element={<ProductDetails session={session} apiBaseUrl={API}/>}/>
    <Route path="/feed" element={<FeedPage/>}/>
    <Route path="/friends" element={<FriendsChatPage/>}/>
    <Route path="/profile/:handle" element={<ProfilePage/>}/>
    <Route path="*" element={<Navigate to="/" replace/>}/>
  </Routes></AppShell>
}

export function AdminRoutes() {
  const session = useAuth()
  const items = [
    { to: '/admin', label: 'Người dùng', icon: FiSettings },
    { to: '/admin/database', label: 'Database', icon: FiDatabase },
    { to: '/', label: 'Trang chính', icon: FiHome },
  ]
  return <AppShell items={items} onSignOut={session.signOut}><Routes>
    <Route path="/admin" element={<AdminPage/>}/>
    <Route path="/admin/database" element={<AdminDatabasePage/>}/>
    <Route path="*" element={<Navigate to="/admin" replace/>}/>
  </Routes></AppShell>
}
