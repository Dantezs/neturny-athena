import { BookOpen, LayoutGrid, Network, Settings, SquarePen, Power } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { cn } from '../../lib/utils'
import { AthenaMark } from './AthenaMark'

type NavItem = {
  label: string
  icon: LucideIcon
  active?: boolean
}

const navItems: NavItem[] = [
  { label: 'Overview', icon: LayoutGrid, active: true },
  { label: 'Paths', icon: Network },
  { label: 'Library', icon: BookOpen },
  { label: 'Notes', icon: SquarePen },
]

export function Sidebar() {
  return (
    <aside className="flex w-14 shrink-0 flex-col border-r border-line bg-background md:w-[72px]">
      <div className="flex h-14 shrink-0 items-center justify-center md:h-[56px]">
        <AthenaMark className="h-6 w-6 text-foreground" />
      </div>

      <nav aria-label="Navegação principal" className="flex flex-col">
        {navItems.map(({ label, icon: Icon, active }) => (
          <button
            key={label}
            type="button"
            aria-current={active ? 'page' : undefined}
            className={cn(
              'relative flex h-[78px] w-full flex-col items-center justify-center gap-2 border-l-2 transition-colors md:h-[86px]',
              active
                ? 'border-primary text-primary'
                : 'border-transparent text-muted hover:text-muted-strong',
            )}
          >
            <Icon className="h-[18px] w-[18px]" strokeWidth={1.5} />
            <span className="hud hidden text-[9px] md:block">{label}</span>
          </button>
        ))}
      </nav>

      <div className="mt-auto flex flex-col items-center gap-5 pb-6 pt-4">
        <button
          type="button"
          aria-label="Configurações"
          className="text-muted transition-colors hover:text-muted-strong"
        >
          <Settings className="h-[18px] w-[18px]" strokeWidth={1.5} />
        </button>
        <button
          type="button"
          aria-label="Sair"
          className="text-muted transition-colors hover:text-muted-strong"
        >
          <Power className="h-[18px] w-[18px]" strokeWidth={1.5} />
        </button>
      </div>
    </aside>
  )
}
