import { ElectronAPI } from '@electron-toolkit/preload'

declare global {
  interface Window {
    electron: ElectronAPI
    api: unknown
    auth: {
      getToken(): Promise<string | null>
      setToken(token: string): Promise<void>
      clearToken(): Promise<void>
    }
    steam: {
      link(args: { loginUrl: string; returnUrl: string }): Promise<string>
    }
  }
}

export {}
