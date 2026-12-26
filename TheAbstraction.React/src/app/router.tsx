import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router'
import { FiDatabase, FiHome, FiMessageCircle, FiPlus, FiSettings, FiUser, FiUsers } from 'react-icons/fi'
import { AppShell } from '@/components/layout/AppShell'
import { useAuth } from '@/features/auth/context'
import { API } from '@/lib/api'
const AdminDatabasePage = lazy(() => import('@/pages/AdminDatabasePage').then((m) => ({ default: m.AdminDatabasePage })))
const AdminPage = lazy(() => import('@/pages/AdminPage').then((m) => ({ default: m.AdminPage })))
const CreateProduct = lazy(() => import('@/pages/CreateProductPage').then((m) => ({ default: m.CreateProduct })))
const FeedPage = lazy(() => import('@/pages/FeedPage').then((m) => ({ default: m.FeedPage })))
const FriendsChatPage = lazy(() => import('@/pages/FriendsChatPage').then((m) => ({ default: m.FriendsChatPage })))
const Marketplace = lazy(() => import('@/pages/MarketplacePage').then((m) => ({ default: m.Marketplace })))
const ProductDetails = lazy(() => import('@/pages/ProductDetailsPage').then((m) => ({ default: m.ProductDetails })))
const ProfilePage = lazy(() => import('@/pages/ProfilePage').then((m) => ({ default: m.ProfilePage })))

export function SocialRoutes() {
  const session = useAuth()
  const items = [
    { to: '/', label: 'Chợ', icon: FiHome },
    { to: '/feed', label: 'Bản tin', icon: FiMessageCircle },
    { to: '/products/new', label: 'Đăng bán', icon: FiPlus },
    { to: '/friends', label: 'Bạn bè', icon: FiUsers },
    { to: `/profile/${session.userName}`, label: 'Hồ sơ', icon: FiUser },
  ]
  return <AppShell items={items} onSignOut={session.signOut}><Suspense fallback={<p role="status" className="text-muted-foreground">Đang tải…</p>}><Routes>
    <Route path="/" element={<Marketplace session={session} apiBaseUrl={API}/>}/>
    <Route path="/products/new" element={<CreateProduct session={session} apiBaseUrl={API}/>}/>
    <Route path="/products/:productId" element={<ProductDetails session={session} apiBaseUrl={API}/>}/>
    <Route path="/feed" element={<FeedPage/>}/>
    <Route path="/friends" element={<FriendsChatPage/>}/>
    <Route path="/profile/:handle" element={<ProfilePage/>}/>
    <Route path="*" element={<Navigate to="/" replace/>}/>
  </Routes></Suspense></AppShell>
}

export function AdminRoutes() {
  const session = useAuth()
  const items = [
    { to: '/admin', label: 'Người dùng', icon: FiSettings },
    { to: '/admin/database', label: 'Database', icon: FiDatabase },
    { to: '/', label: 'Trang chính', icon: FiHome },
  ]
  return <AppShell items={items} onSignOut={session.signOut}><Suspense fallback={<p role="status" className="text-muted-foreground">Đang tải…</p>}><Routes>
    <Route path="/admin" element={<AdminPage/>}/>
    <Route path="/admin/database" element={<AdminDatabasePage/>}/>
    <Route path="*" element={<Navigate to="/admin" replace/>}/>
  </Routes></Suspense></AppShell>
}
