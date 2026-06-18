import { app, safeStorage } from 'electron'
import { existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const tokenFile = join(app.getPath('userData'), 'auth.bin')

export function saveToken(token: string): void {
  const bytes = safeStorage.isEncryptionAvailable()
    ? safeStorage.encryptString(token)
    : Buffer.from(token, 'utf8')
  writeFileSync(tokenFile, bytes)
}

export function loadToken(): string | null {
  if (!existsSync(tokenFile)) return null
  try {
    const bytes = readFileSync(tokenFile)
    return safeStorage.isEncryptionAvailable()
      ? safeStorage.decryptString(bytes)
      : bytes.toString('utf8')
  } catch {
    return null
  }
}

export function clearToken(): void {
  if (existsSync(tokenFile)) rmSync(tokenFile)
}
