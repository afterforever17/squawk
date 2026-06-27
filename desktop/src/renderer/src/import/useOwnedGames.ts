import { useQuery } from '@tanstack/react-query'
import { getOwnedGames } from './api'
import type { OwnedGame } from './types'

export const OWNED_GAMES_KEY = ['ownedGames']

export function useOwnedGames() {
  return useQuery<OwnedGame[]>({
    queryKey: OWNED_GAMES_KEY,
    queryFn: getOwnedGames,
    refetchOnWindowFocus: false
  })
}
