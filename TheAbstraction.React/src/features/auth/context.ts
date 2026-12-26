import { createContext, useContext } from 'react'
import { type AuthSession } from '@/features/auth/types'

export const AuthContext = createContext<AuthContextValue | null>(null)

export type AuthContextValue = AuthSession & { signOut: () => void }

export function useAuth() {
  const session = useContext(AuthContext)
  if (!session) throw new Error('Private pages need an authenticated session')
  return session
}
