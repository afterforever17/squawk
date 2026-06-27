import { API_BASE } from './config'
import { getToken } from '../auth/token'

interface ErrorBody {
  message?: string
}

export function authedFetch(path: string, init?: RequestInit): Promise<Response> {
  return fetch(`${API_BASE}${path}`, {
    ...init,
    headers: {
      ...(init?.headers ?? {}),
      Authorization: `Bearer ${getToken()}`
    }
  })
}

export async function readError(res: Response): Promise<string> {
  const data = (await res.json().catch(() => null)) as ErrorBody | null
  return data?.message ?? 'Something went wrong. Please try again.'
}