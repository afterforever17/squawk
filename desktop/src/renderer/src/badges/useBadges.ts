import { useQuery } from '@tanstack/react-query'
import { getBadges } from './api'
import type { Badge } from './types'

export const BADGES_KEY = ['badges']

export function useBadges() {
  return useQuery<Badge[]>({
    queryKey: BADGES_KEY,
    queryFn: getBadges,
    refetchOnWindowFocus: false
  })
}
