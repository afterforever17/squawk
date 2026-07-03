import {
  Award,
  Calendar,
  House,
  LibraryBig,
  /* Network, */
  /* Puzzle, */
  Shield,
  Trophy,
  type LucideIcon
} from 'lucide-react'

export interface NavItem {
  to: string
  label: string
  icon: LucideIcon
  end?: boolean
  adminOnly?: boolean
}

export const navItems: NavItem[] = [
  { to: '/', label: 'Home', icon: House, end: true },
  { to: '/library', label: 'Library', icon: LibraryBig },
  { to: '/achievements', label: 'Achievements', icon: Trophy },
  { to: '/badges', label: 'Badges', icon: Award },
  // { to: '/tech-trees', label: 'Tech Trees', icon: Network },
  { to: '/events', label: 'Events', icon: Calendar },
  // { to: '/extensions', label: 'Extensions', icon: Puzzle },
  { to: '/admin', label: 'Admin', icon: Shield, adminOnly: true }
]
