import { useQuery } from '@tanstack/react-query'
import { getAllAchievements } from './api'
import type { Achievement } from './types'

export const ACHIEVEMENTS_KEY = ['achievements']

export function useAllAchievements() {
  return useQuery<Achievement[]>({
    queryKey: ACHIEVEMENTS_KEY,
    queryFn: getAllAchievements,
    refetchOnWindowFocus: false
  })
}
