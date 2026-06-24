import { contextBridge, ipcRenderer } from 'electron'
import { electronAPI } from '@electron-toolkit/preload'

// Custom APIs for renderer
const api = {}

const auth = {
  getToken: (): Promise<string | null> => ipcRenderer.invoke('auth:get'),
  setToken: (token: string): Promise<void> => ipcRenderer.invoke('auth:set', token),
  clearToken: (): Promise<void> => ipcRenderer.invoke('auth:clear')
}

const steam = {
  link: (args: { loginUrl: string; returnUrl: string }): Promise<string> =>
    ipcRenderer.invoke('steam:link', args)
}

// Use `contextBridge` APIs to expose Electron APIs to
// renderer only if context isolation is enabled, otherwise
// just add to the DOM global.
if (process.contextIsolated) {
  try {
    contextBridge.exposeInMainWorld('electron', electronAPI)
    contextBridge.exposeInMainWorld('api', api)
    contextBridge.exposeInMainWorld('auth', auth)
    contextBridge.exposeInMainWorld('steam', steam)
  } catch (error) {
    console.error(error)
  }
} else {
  // @ts-ignore (define in dts)
  window.electron = electronAPI
  // @ts-ignore (define in dts)
  window.api = api
}
