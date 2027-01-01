import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useAuth } from '@/features/auth/context'
import { profileService } from '../services/profileService'
import { toProfile } from '../toProfile'

export type ProfileSavePayload = {
  form: FormData
  avatarFile?: File | null
  coverFile?: File | null
  removeAvatar?: boolean
  removeCover?: boolean
}

export function useProfile(handle: string) {
  const { token } = useAuth()
  const client = useQueryClient()
  const queryKey = ['user-profile', handle]
  const query = useQuery({ queryKey, queryFn: () => profileService.getByHandle(token, handle) })
  const save = useMutation({
    mutationFn: async ({ form, avatarFile, coverFile, removeAvatar, removeCover }: ProfileSavePayload) => {
      if (!query.data) throw new Error('Không tìm thấy tài khoản.')
      const userId = query.data.user.id
      let profile = await profileService.update(token, userId, toProfile(form, query.data.profile))
      if (avatarFile)
        profile = await profileService.uploadImage(token, userId, 'avatar', avatarFile)
      else if (removeAvatar)
        profile = await profileService.deleteImage(token, userId, 'avatar')
      if (coverFile)
        profile = await profileService.uploadImage(token, userId, 'cover', coverFile)
      else if (removeCover)
        profile = await profileService.deleteImage(token, userId, 'cover')
      return profile
    },
    onSuccess: (profile) => {
      if (query.data) client.setQueryData(queryKey, { user: query.data.user, profile })
    },
  })
  return { query, save }
}
