import { useQuery } from '@tanstack/react-query'
import { getConnection } from './api'
import type { SteamConnection } from './types'

export const STEAM_CONNECTION_KEY = ['steamConnection']

export function useSteamConnection() {
  return useQuery<SteamConnection>({
    queryKey: STEAM_CONNECTION_KEY,
    queryFn: getConnection,
    refetchOnWindowFocus: false
  })
}
