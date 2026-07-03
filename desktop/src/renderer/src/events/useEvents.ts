import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { getEvents, joinEvent } from './api'
import type { CommunityEvent } from './types'

export const EVENTS_KEY = ['events'] as const

export function useEvents() {
  return useQuery<CommunityEvent[]>({
    queryKey: EVENTS_KEY,
    queryFn: getEvents,
    refetchOnWindowFocus: false
  })
}

export function useJoinEvent() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: joinEvent,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: EVENTS_KEY })
  })
}
