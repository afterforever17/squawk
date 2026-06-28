import { useMutation, useQueryClient } from '@tanstack/react-query'
import { importGames } from './api'
import type { ImportSummary } from './types'
import { LIBRARY_KEY } from '@/library/useLibrary'
import { STEAM_CONNECTION_KEY } from '@/steam/useSteamConnection'

export function useImportGames() {
  const queryClient = useQueryClient()
  return useMutation<ImportSummary, Error, number[]>({
    mutationFn: importGames,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: LIBRARY_KEY })
      queryClient.invalidateQueries({ queryKey: STEAM_CONNECTION_KEY })
    }
  })
}