import './assets/main.css'
import '@fontsource-variable/inter/index.css'
import '@fontsource/russo-one/index.css'
import React from 'react'
import ReactDOM from 'react-dom/client'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { App } from './App'
import { loadToken } from './auth/token'

const queryClient = new QueryClient()

loadToken().then(() => {
  ReactDOM.createRoot(document.getElementById('root')!).render(
    <React.StrictMode>
      <QueryClientProvider client={queryClient}>
        <App />
      </QueryClientProvider>
    </React.StrictMode>
  )
})