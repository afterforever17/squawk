import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  acceptFriendRequest,
  getActivity,
  getFriends,
  removeFriendship,
  sendFriendRequest
} from './api'
import type { ActivityEntry, FriendsData } from './types'

export const FRIENDS_KEY = ['friends'] as const

export function useFriends() {
  return useQuery<FriendsData>({
    queryKey: FRIENDS_KEY,
    queryFn: getFriends,
    refetchOnWindowFocus: false
  })
}

export function useActivity() {
  return useQuery<ActivityEntry[]>({
    queryKey: ['activity'],
    queryFn: getActivity,
    refetchOnWindowFocus: false
  })
}

export function useFriendActions() {
  const queryClient = useQueryClient()
  const invalidate = () => queryClient.invalidateQueries({ queryKey: FRIENDS_KEY })

  const send = useMutation({ mutationFn: sendFriendRequest, onSuccess: invalidate })
  const accept = useMutation({ mutationFn: acceptFriendRequest, onSuccess: invalidate })
  const remove = useMutation({ mutationFn: removeFriendship, onSuccess: invalidate })

  return { send, accept, remove }
}
