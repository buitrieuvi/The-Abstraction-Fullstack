import { useCallback, useEffect, useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router'
import { AdminRoutes, SocialRoutes } from '@/app/router'
import { type AuthSession } from '@/features/auth/types'
import { readSession, tokenHasAdminRole } from '@/features/auth/session'
import { AuthContext } from '@/features/auth/context'
import { AdminAccessDenied } from '@/features/auth/components/AdminAccessDenied'
import { AuthPage } from '@/pages/AuthPage'

export default function App() {
  const location = useLocation()
  const navigate = useNavigate()
  const [session, setSession] = useState<AuthSession | null>(readSession)
  const finishLogin = (next: AuthSession) => {
    localStorage.setItem('abstraction-user', JSON.stringify(next))
    setSession(next)
    navigate(tokenHasAdminRole(next.token) && location.pathname === '/admin/login' ? '/admin' : '/', { replace: true })
  }
  const signOut = useCallback(() => {
    localStorage.removeItem('abstraction-user')
    setSession(null)
    navigate('/login', { replace: true })
  }, [navigate])

  useEffect(() => {
    window.addEventListener('auth:expired', signOut)
    return () => window.removeEventListener('auth:expired', signOut)
  }, [signOut])

  if (!session) {
    const path = location.pathname
    const mode = path === '/admin/login' ? 'admin' : path === '/register' ? 'register' : path === '/forgot-password' ? 'forgot' : 'login'
    return <AuthPage mode={mode} onAuthenticated={finishLogin}/>
  }
  if (location.pathname === '/admin/login') return <Navigate to={tokenHasAdminRole(session.token) ? '/admin' : '/'} replace/>
  if (location.pathname === '/login' || location.pathname === '/register' || location.pathname === '/forgot-password') return <Navigate to="/" replace/>
  if (location.pathname.startsWith('/admin')) {
    return <AuthContext.Provider value={{ ...session, signOut }}>{tokenHasAdminRole(session.token) ? <AdminRoutes/> : <AdminAccessDenied/>}</AuthContext.Provider>
  }
  return <AuthContext.Provider value={{ ...session, signOut }}><SocialRoutes/></AuthContext.Provider>
}
