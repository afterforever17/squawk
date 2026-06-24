import { API_BASE } from '../lib/config'
import { getToken } from './token'
import type { LoginRequest, RegisterRequest, AuthResponse, AuthUser } from './types'

interface ErrorBody {
  message?: string
  errors?: Record<string, string[]>
}


export class ApiError extends Error {
  fields?: Record<string, string[]>
  constructor(message: string, fields?: Record<string, string[]>) {
    super(message)
    this.fields = fields
  }
}

export class SessionUnreachableError extends Error {}

function errorMessage(data: ErrorBody | null): string {
  if (data?.message) return data.message
  if (data?.errors) {
    const messages = Object.values(data.errors).flat()
    if (messages.length > 0) return messages[0]
  }
  return 'Something went wrong. Please try again.'
}

async function post<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })

  const data = await res.json().catch(() => null)

  if (!res.ok) {
    throw new ApiError(errorMessage(data), data?.errors)
  }

  return data as T
}

export function login(body: LoginRequest): Promise<AuthResponse> {
  return post<AuthResponse>('/api/auth/login', body)
}

export function register(body: RegisterRequest): Promise<AuthResponse> {
  return post<AuthResponse>('/api/auth/register', body)
}

export async function fetchMe(): Promise<AuthUser> {
  let res: Response
  try {
    res = await fetch(`${API_BASE}/api/auth/me`, {
      headers: { Authorization: `Bearer ${getToken()}` },
      signal: AbortSignal.timeout(8000),
    })
  } catch {
    throw new SessionUnreachableError()
  }

  if (res.status === 401) {
    throw new Error('Session expired')
  }
  if (!res.ok) {
    throw new SessionUnreachableError()
  }

  return res.json()
}