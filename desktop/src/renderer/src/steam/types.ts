export interface SteamLoginUrl {
  loginUrl: string
  returnUrl: string
}

export interface SteamConnection {
  connected: boolean
  externalId?: string | null
  externalUsername?: string | null
  linkedAt?: string | null
  lastImportedAt?: string | null
}
