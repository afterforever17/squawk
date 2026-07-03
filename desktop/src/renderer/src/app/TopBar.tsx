// import { NotificationBell } from './NotificationBell'
import { SearchBar } from '@renderer/search/SearchBar'
export function TopBar() {
  return (
    <header className="flex h-16 flex-none items-center gap-4 border-b border-border px-6">
      <SearchBar />
      {/* <NotificationBell /> */}
    </header>
  )
}
