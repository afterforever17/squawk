import { useMutation, useQueryClient } from '@tanstack/react-query'
import { importGames } from './api'
import type { ImportSummary } from './types'
import { LIBRARY_KEY } from '@/library/useLibrary'
import { STEAM_CONNECTION_KEY } from '@/steam/useSteamConnection'
import { ACHIEVEMENTS_KEY } from '@/achievements/useAllAchievements'
import { GAME_ACHIEVEMENTS_KEY } from '@/achievements/useGameAchievements'
import { BADGES_KEY } from '@/badges/useBadges'
import { PROFILE_KEY } from '@/profile/useProfile'
import { EVENTS_KEY } from '@renderer/events/useEvents'

export function useImportGames() {
  const queryClient = useQueryClient()
  return useMutation<ImportSummary, Error, number[]>({
    mutationFn: importGames,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: LIBRARY_KEY })
      queryClient.invalidateQueries({ queryKey: STEAM_CONNECTION_KEY })
      queryClient.invalidateQueries({ queryKey: ACHIEVEMENTS_KEY })
      queryClient.invalidateQueries({ queryKey: GAME_ACHIEVEMENTS_KEY })
      queryClient.invalidateQueries({ queryKey: BADGES_KEY })
      queryClient.invalidateQueries({ queryKey: PROFILE_KEY })
      queryClient.invalidateQueries({ queryKey: EVENTS_KEY })
    }
  })
}