export interface LoginRequest {
  email: string
  password: string
}

export interface RegisterRequest {
  email: string
  displayName: string
  password: string
}

export interface AuthUser {
  userId: number
  email: string
  displayName: string
  role: string,
  avatarUrl?: string | null
}

export interface AuthResponse extends AuthUser {
  token: string
  expiresAt: string
}
