import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { login as loginRequest, register as registerRequest, fetchMe } from './api'
import { getToken, saveToken, clearToken } from './token'
import type { AuthResponse, AuthUser, LoginRequest, RegisterRequest } from './types'

const ME_KEY = ['me']

function toUser(res: AuthResponse): AuthUser {
  return {
    userId: res.userId,
    email: res.email,
    displayName: res.displayName,
    role: res.role,
  }
}

export function useAuth() {
  const queryClient = useQueryClient()

  const meQuery = useQuery<AuthUser | null>({
    queryKey: ME_KEY,
    queryFn: fetchMe,
    enabled: getToken() !== null,
    retry: false,
    refetchOnWindowFocus: false,
  })

  const loginMutation = useMutation({
    mutationFn: (body: LoginRequest) => loginRequest(body),
    onSuccess: async (res) => {
      await saveToken(res.token)
      queryClient.setQueryData(ME_KEY, toUser(res))
    },
  })

  const registerMutation = useMutation({
    mutationFn: (body: RegisterRequest) => registerRequest(body),
    onSuccess: async (res) => {
      await saveToken(res.token)
      queryClient.setQueryData(ME_KEY, toUser(res))
    },
  })

  async function logout() {
    await clearToken()
    queryClient.setQueryData(ME_KEY, null)
  }

  return {
    user: meQuery.data ?? null,
    isLoading: meQuery.isLoading,
    login: loginMutation.mutateAsync,
    register: registerMutation.mutateAsync,
    logout,
  }
}