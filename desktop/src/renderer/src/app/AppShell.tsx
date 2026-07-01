import { Outlet } from 'react-router'
import { Sidebar } from './Sidebar'
import { TopBar } from './TopBar'
import { SocialBubble } from './SocialBubble'
import { PersonalizationGate } from '@/personalization/PersonalizationGate'

export function AppShell() {
  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      <main className="flex min-w-0 flex-1 flex-col">
        <TopBar />
        <section className="relative flex-1 overflow-auto">
          <Outlet />
        </section>
      </main>
      <PersonalizationGate />
      <SocialBubble />
    </div>
  )
}
