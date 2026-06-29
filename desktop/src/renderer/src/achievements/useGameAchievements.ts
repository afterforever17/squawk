import { useQuery } from '@tanstack/react-query'
import { getGameAchievements } from './api'
import type { GameAchievements } from './types'

export const GAME_ACHIEVEMENTS_KEY = ['gameAchievements']

export function useGameAchievements(appId: number) {
  return useQuery<GameAchievements>({
    queryKey: [...GAME_ACHIEVEMENTS_KEY, appId],
    queryFn: () => getGameAchievements(appId),
    refetchOnWindowFocus: false
  })
}
