import { useMutation, useQueryClient } from '@tanstack/react-query'
import { updateProfile } from './api'
import { PROFILE_KEY } from './useProfile'
import { ME_KEY } from '@/auth/useAuth'
import type { Profile, UpdateProfileRequest } from './types'

export function useUpdateProfile() {
  const queryClient = useQueryClient()

  const mutation = useMutation({
    mutationFn: (req: UpdateProfileRequest) => updateProfile(req),
    onSuccess: (data) => {
      queryClient.setQueryData<Profile>(PROFILE_KEY, data)
      queryClient.invalidateQueries({ queryKey: ME_KEY })
    }
  })

  return {
    saveProfile: mutation.mutateAsync,
    isSaving: mutation.isPending,
    saveError: mutation.error
  }
}
