import { NavLink } from 'react-router'
import { RefreshCw, Settings, LogOut } from 'lucide-react'
import { useAuth } from '@/auth/useAuth'
import { BrandBand } from '@/components/brand/BrandBand'
import { navItems, type NavItem } from './navItems'
import { ProfileDialog } from './ProfileDialog'
import { SettingsDialog } from './SettingsDialog'

function SidebarNavItem({ item }: { item: NavItem }) {
  const Icon = item.icon
  return (
    <NavLink
      to={item.to}
      end={item.end}
      className={({ isActive }) =>
        `relative flex w-full items-center gap-3 rounded-[9px] px-3 py-2.25 text-sm font-medium transition-colors ${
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
  const { user, logout } = useAuth()
  const mainItems = navItems.filter((item) => !item.adminOnly)
  const adminItem = navItems.find((item) => item.adminOnly)

  return (
    <aside className="flex w-66 flex-none flex-col border-r border-border bg-sidebar">
      <BrandBand />

      <div className="px-4 pt-4.5 pb-3.5">
        <div className="flex items-center gap-3">
          <div className="grid size-11 flex-none place-items-center rounded-full bg-secondary font-display text-[17px] ring-2 ring-primary ring-offset-2 ring-offset-sidebar">
            {user?.displayName?.charAt(0).toUpperCase()}
          </div>
          <div>
            <div className="text-base font-semibold">{user?.displayName}</div>
            <div className="flex items-center gap-1.5 text-[13px] text-muted-foreground">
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
        <div className="flex items-center gap-2 py-1 pl-3 pr-1 text-[13px] text-muted-foreground">
          <span className="size-2 rounded-full bg-muted-foreground" />
          <span className="flex-1">Not synced yet</span>
          <button
            aria-label="Sync now"
            className="grid size-7 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
          >
            <RefreshCw className="size-4" />
          </button>
        </div>
        <SettingsDialog />
        <button
          onClick={() => logout().catch(console.error)}
          className="flex w-full items-center gap-3 rounded-[9px] px-3 py-2.25 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
        >
          <LogOut className="size-5" />
          Log out
        </button>
      </div>
    </aside>
  )
}
