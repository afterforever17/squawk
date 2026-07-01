import { useMutation, useQueryClient } from '@tanstack/react-query'
import { updatePersonalization } from './api'
import { PERSONALIZATION_KEY } from './usePersonalization'
import { LIBRARY_KEY } from '@/library/useLibrary'
import { ACHIEVEMENTS_KEY } from '@/achievements/useAllAchievements'
import { GAME_ACHIEVEMENTS_KEY } from '@/achievements/useGameAchievements'
import type { Personalization } from './types'

export function useUpdatePersonalization() {
  const queryClient = useQueryClient()

  const mutation = useMutation({
    mutationFn: (vars: { filterPresetName: string | null; ignoredTags: string[] }) =>
      updatePersonalization(vars.filterPresetName, vars.ignoredTags),
    onSuccess: (data) => {
      queryClient.setQueryData<Personalization>(PERSONALIZATION_KEY, data)
      queryClient.invalidateQueries({ queryKey: LIBRARY_KEY })
      queryClient.invalidateQueries({ queryKey: ACHIEVEMENTS_KEY })
      queryClient.invalidateQueries({ queryKey: GAME_ACHIEVEMENTS_KEY })
    }
  })

  return {
    savePersonalization: mutation.mutateAsync,
    isSaving: mutation.isPending
  }
}
