import { type AuthSession } from '@/features/auth/types'

export function readSession(): AuthSession | null {
  try {
    const value = JSON.parse(localStorage.getItem('abstraction-user') || 'null')
    if (!value?.token || !value?.userId) return null
    return { userId: value.userId, name: value.name || value.fullName || 'Thành viên', userName: value.userName || value.name || 'member', token: value.token }
  } catch { return null }
}

export function tokenHasAdminRole(token: string): boolean {
  try {
    const payload = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')))
    const roleClaims = [payload.role, payload.roles, payload['http://schemas.microsoft.com/ws/2008/06/identity/claims/role']].flat().filter(Boolean)
    return roleClaims.some((role) => ['admin', 'administrator'].includes(String(role).toLowerCase()))
  } catch { return false }
}
