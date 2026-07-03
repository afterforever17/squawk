import { useMutation, useQueryClient } from '@tanstack/react-query'
import { disconnect as disconnectRequest } from './api'
import { STEAM_CONNECTION_KEY } from './useSteamConnection'
import { LIBRARY_KEY } from '@/library/useLibrary'
import { ACHIEVEMENTS_KEY } from '@/achievements/useAllAchievements'
import { GAME_ACHIEVEMENTS_KEY } from '@/achievements/useGameAchievements'
import { BADGES_KEY } from '@/badges/useBadges'
import { PROFILE_KEY } from '@/profile/useProfile'
import { EVENTS_KEY } from '@renderer/events/useEvents'
import type { SteamConnection } from './types'


export function useDisconnectSteam() {
  const queryClient = useQueryClient()

  const mutation = useMutation({
    mutationFn: () => disconnectRequest(),
    onSuccess: () => {
      queryClient.setQueryData<SteamConnection>(STEAM_CONNECTION_KEY, { connected: false })
      queryClient.invalidateQueries({ queryKey: LIBRARY_KEY })
      queryClient.invalidateQueries({ queryKey: ACHIEVEMENTS_KEY })
      queryClient.invalidateQueries({ queryKey: GAME_ACHIEVEMENTS_KEY })
      queryClient.invalidateQueries({ queryKey: BADGES_KEY })
      queryClient.invalidateQueries({ queryKey: PROFILE_KEY })
      queryClient.invalidateQueries({ queryKey: EVENTS_KEY })
    }
  })

  return {
    disconnect: mutation.mutateAsync,
    isDisconnecting: mutation.isPending
  }
}
