import { useMutation, useQueryClient } from '@tanstack/react-query'
import { disconnect as disconnectRequest } from './api'
import { STEAM_CONNECTION_KEY } from './useSteamConnection'
import { LIBRARY_KEY } from '@/library/useLibrary'
import type { SteamConnection } from './types'

export function useDisconnectSteam() {
  const queryClient = useQueryClient()

  const mutation = useMutation({
    mutationFn: () => disconnectRequest(),
    onSuccess: () => {
      queryClient.setQueryData<SteamConnection>(STEAM_CONNECTION_KEY, { connected: false })
      queryClient.invalidateQueries({ queryKey: LIBRARY_KEY })
    }
  })

  return {
    disconnect: mutation.mutateAsync,
    isDisconnecting: mutation.isPending
  }
}
