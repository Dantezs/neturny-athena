import { BookOpen, LayoutGrid, Network, SquarePen } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

export type NavItem = {
  to: string
  label: string
  icon: LucideIcon
}

export const navItems: NavItem[] = [
  { to: '/', label: 'Overview', icon: LayoutGrid },
  { to: '/paths', label: 'Paths', icon: Network },
  { to: '/library', label: 'Library', icon: BookOpen },
  { to: '/notes', label: 'Notes', icon: SquarePen },
]
