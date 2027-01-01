import { socialRequest } from '@/lib/api'
import type { ProfileUser, UserProfile } from '../types'

const path = (id: string) => `/users/${encodeURIComponent(id)}/profile`

function imageForm(file: File) {
  const form = new FormData()
  form.append('file', file)
  return form
}

export const profileService = {
  async getByHandle(token: string, handle: string) {
    const user = await socialRequest<ProfileUser>(`/users?userName=${encodeURIComponent(handle)}`, token)
    return { user, profile: await socialRequest<UserProfile>(path(user.id), token) }
  },
  update: (token: string, id: string, profile: UserProfile) =>
    socialRequest<UserProfile>(path(id), token, { method: 'PUT', body: JSON.stringify(profile) }),
  uploadImage: (token: string, id: string, kind: 'avatar' | 'cover', file: File) =>
    socialRequest<UserProfile>(`${path(id)}/${kind}`, token, { method: 'POST', body: imageForm(file) }),
  deleteImage: (token: string, id: string, kind: 'avatar' | 'cover') =>
    socialRequest<UserProfile>(`${path(id)}/${kind}`, token, { method: 'DELETE' }),
}
