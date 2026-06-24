import { BrowserWindow } from 'electron'

export function openSteamLogin(
  parent: BrowserWindow | undefined,
  loginUrl: string,
  returnUrl: string
): Promise<string> {
  return new Promise((resolve, reject) => {
    const popup = new BrowserWindow({
      width: 820,
      height: 760,
      parent,
      modal: parent !== undefined,
      autoHideMenuBar: true,
      webPreferences: {
        sandbox: true,
        partition: 'steam-openid'
      }
    })

    let settled = false

    function settle(action: () => void): void {
      if (settled) return
      settled = true
      action()
      if (!popup.isDestroyed()) popup.close()
    }

    function handle(url: string): boolean {
      if (!url.startsWith(returnUrl)) return false
      settle(() => resolve(url))
      return true
    }

    popup.webContents.on('will-redirect', (event, url) => {
      if (handle(url)) event.preventDefault()
    })
    popup.webContents.on('will-navigate', (event, url) => {
      if (handle(url)) event.preventDefault()
    })
    popup.webContents.on('did-navigate', (_event, url) => {
      handle(url)
    })
    popup.webContents.setWindowOpenHandler(() => ({ action: 'deny' }))

    popup.on('closed', () => {
      if (!settled) {
        settled = true
        reject(new Error('Steam sign-in was cancelled.'))
      }
    })

    popup.loadURL(loginUrl)
  })
}
