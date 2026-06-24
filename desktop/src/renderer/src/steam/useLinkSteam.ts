import { useMutation, useQueryClient } from '@tanstack/react-query'
import { completeLink, getLoginUrl } from './api'
import { STEAM_CONNECTION_KEY } from './useSteamConnection'
import type { SteamConnection } from './types'

export function useLinkSteam() {
  const queryClient = useQueryClient()

  const mutation = useMutation<SteamConnection>({
    mutationFn: async () => {
      const { loginUrl, returnUrl } = await getLoginUrl()
      const returnedUrl = await window.steam.link({ loginUrl, returnUrl })
      return completeLink(returnedUrl)
    },
    onSuccess: (connection) => {
      queryClient.setQueryData(STEAM_CONNECTION_KEY, connection)
    }
  })

  return {
    link: mutation.mutateAsync,
    isLinking: mutation.isPending,
    error: mutation.error as Error | null
  }
}
