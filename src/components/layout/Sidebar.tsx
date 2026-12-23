import { Link, NavLink } from 'react-router-dom'
import { Settings, Power } from 'lucide-react'
import { cn } from '../../lib/utils'
import { navItems } from '../../app/navigation'
import { AthenaMark } from './AthenaMark'

export function Sidebar() {
  return (
    <aside className="flex w-14 shrink-0 flex-col border-r border-line bg-background/80 shadow-[inset_-1px_0_0_rgb(255_255_255/0.02)] md:w-[72px]">
      <div className="flex h-14 shrink-0 items-center justify-center md:h-[56px]">
        <AthenaMark className="h-6 w-6 text-foreground" />
      </div>

      <nav aria-label="Navegação principal" className="flex flex-col">
        {navItems.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            aria-label={label}
            title={label}
            className={({ isActive }) =>
              cn(
                'relative flex h-[78px] w-full flex-col items-center justify-center gap-2 border-l-2 transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-primary/60 md:h-[86px]',
                isActive
                  ? 'border-primary bg-[linear-gradient(90deg,rgb(180_243_66/0.07),transparent_78%)] text-primary'
                  : 'border-transparent text-muted hover:bg-white/[0.015] hover:text-muted-strong',
              )
            }
          >
            <Icon className="h-5 w-5" strokeWidth={1.6} />
            <span className="hud hidden text-[11px] font-semibold md:block">
              {label}
            </span>
          </NavLink>
        ))}
      </nav>

      <div className="mt-auto flex flex-col items-center gap-5 pb-6 pt-4">
        <Link
          to="/settings"
          aria-label="Configurações"
          title="Settings — placeholder"
          className="text-muted transition-colors hover:text-muted-strong focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary/60"
        >
          <Settings className="h-5 w-5" strokeWidth={1.6} />
        </Link>
        <button
          type="button"
          aria-label="Sair — indisponível nesta versão"
          aria-disabled="true"
          disabled
          title="Sign out is unavailable — no account system yet"
          className="cursor-not-allowed text-muted"
        >
          <Power className="h-5 w-5" strokeWidth={1.6} />
        </button>
      </div>
    </aside>
  )
}
