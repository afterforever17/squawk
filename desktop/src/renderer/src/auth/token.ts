let current: string | null = null

export function getToken(): string | null {
  return current
}

export async function loadToken(): Promise<void> {
  current = await window.auth.getToken()
}

export async function saveToken(token: string): Promise<void> {
  current = token
  await window.auth.setToken(token)
}

export async function clearToken(): Promise<void> {
  current = null
  await window.auth.clearToken()
}
