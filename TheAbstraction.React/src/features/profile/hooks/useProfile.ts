import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useAuth } from '@/features/auth/context'
import { profileService } from '../services/profileService'
import { toProfile } from '../toProfile'

export function useProfile(handle: string) {
  const { token } = useAuth()
  const client = useQueryClient()
  const queryKey = ['user-profile', handle]
  const query = useQuery({ queryKey, queryFn: () => profileService.getByHandle(token, handle) })
  const save = useMutation({
    mutationFn: async (form: FormData) => {
      if (!query.data) throw new Error('Không tìm thấy tài khoản.')
      return profileService.update(token, query.data.user.id, toProfile(form, query.data.profile))
    },
    onSuccess: (profile) => {
      if (query.data) client.setQueryData(queryKey, { user: query.data.user, profile })
    },
  })
  return { query, save }
}
