import { NavLink } from 'react-router'
import { useAuth } from '@/auth/useAuth'
import { BrandBand } from '@/components/brand/BrandBand'
import { navItems, type NavItem } from './navItems'
import { ProfileDialog } from './ProfileDialog'
import { SettingsDialog } from './SettingsDialog'
import { SyncStatus } from './SyncStatus'
import { useState } from 'react'
import { avatarImage } from '@/lib/avatarImage'

function SidebarAvatar({
  displayName,
  avatarUrl
}: {
  displayName?: string
  avatarUrl?: string | null
}) {
  const [failed, setFailed] = useState(false)
  const src = avatarUrl ? avatarImage(avatarUrl) : null
  const showImage = !!src && !failed

  return (
    <div className="grid size-11 flex-none place-items-center overflow-hidden rounded-full bg-secondary font-display text-[17px] ring-2 ring-primary ring-offset-2 ring-offset-sidebar">
      {showImage ? (
        <img
          src={src!}
          alt=""
          onError={() => setFailed(true)}
          className="size-full rounded-full object-cover"
        />
      ) : (
        displayName?.charAt(0).toUpperCase()
      )}
    </div>
  )
}

function SidebarNavItem({ item }: { item: NavItem }) {
  const Icon = item.icon
  return (
    <NavLink
      to={item.to}
      end={item.end}
      className={({ isActive }) =>
        `relative flex w-full items-center gap-3 rounded-lg px-3 py-2.25 text-sm font-medium transition-colors ${
          isActive
            ? 'bg-secondary font-semibold text-foreground'
            : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
        }`
      }
    >
      {({ isActive }) => (
        <>
          {isActive && (
            <span className="absolute left-0 top-1.75 bottom-1.75 w-0.75 rounded-r-[3px] bg-primary" />
          )}
          <Icon className="size-5" />
          {item.label}
        </>
      )}
    </NavLink>
  )
}
export function Sidebar() {
  const { user } = useAuth()
  const mainItems = navItems.filter((item) => !item.adminOnly)
  const adminItem = navItems.find((item) => item.adminOnly)
  return (
    <aside className="flex w-66 flex-none flex-col border-r border-border bg-sidebar">
      <BrandBand />
      <div className="px-4 pt-4.5 pb-3.5">
        <div className="flex items-center gap-3">
          <SidebarAvatar displayName={user?.displayName} avatarUrl={user?.avatarUrl} />
          <div>
            <div className="text-base font-semibold">{user?.displayName}</div>
            <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
              <span className="size-2 rounded-full bg-primary" />
              Online
            </div>
          </div>
        </div>
        <ProfileDialog />
      </div>
      <nav className="flex flex-col gap-0.5 px-3 py-1.5">
        {mainItems.map((item) => (
          <SidebarNavItem key={item.to} item={item} />
        ))}
      </nav>
      <div className="mt-auto px-3 py-1.5">
        {user?.role === 'Admin' && adminItem && <SidebarNavItem item={adminItem} />}
      </div>
      <div className="border-t border-border px-3 pt-2.5 pb-3">
        <SyncStatus />
        <SettingsDialog />
      </div>
    </aside>
  )
}
