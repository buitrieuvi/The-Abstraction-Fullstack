import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useAuth } from '@/features/auth/context'
import { friendService } from '../services/friendService'
import { FRIENDS_KEY } from '../types'

export function useFriends() {
  const { userId, token } = useAuth()
  return useQuery({ queryKey: [...FRIENDS_KEY, userId], queryFn: () => friendService.list(token), staleTime: 60_000 })
}

export function useFriendActions(searchTerm: string) {
  const { userId, token } = useAuth()
  const client = useQueryClient()
  const refresh = () => {
    void client.invalidateQueries({ queryKey: FRIENDS_KEY })
    void client.invalidateQueries({ queryKey: ['social', 'friend-requests'] })
    void client.invalidateQueries({ queryKey: ['social', 'people-search'] })
  }
  const requests = useQuery({ queryKey: ['social', 'friend-requests', userId], queryFn: () => friendService.requests(token) })
  const searchResults = useQuery({
    queryKey: ['social', 'people-search', userId, searchTerm],
    queryFn: () => friendService.search(token, searchTerm),
    enabled: searchTerm.length >= 2,
  })
  const sendRequest = useMutation({ mutationFn: (id: string) => friendService.sendRequest(token, id), onSuccess: refresh })
  const accept = useMutation({ mutationFn: (id: string) => friendService.accept(token, id), onSuccess: refresh })
  return { requests, searchResults, sendRequest, accept }
}
