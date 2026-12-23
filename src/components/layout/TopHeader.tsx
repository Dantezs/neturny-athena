import { useEffect, useRef, useState } from 'react'
import { NavLink } from 'react-router-dom'
import { cn } from '../../lib/utils'
import { formatLocalDate, formatLocalTime } from '../../domain/dashboard'
import { navItems } from '../../app/navigation'
import { useLocalNow } from '../../lib/hooks/useLocalNow'

export function TopHeader() {
  const now = useLocalNow()
  const [menuOpen, setMenuOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!menuOpen) return

    const onPointerDown = (event: PointerEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false)
      }
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false)
    }

    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [menuOpen])

  const localDate = formatLocalDate(now)
  const localTime = formatLocalTime(now)
  const localZone = Intl.DateTimeFormat().resolvedOptions().timeZone

  return (
    <header className="relative z-20 flex h-14 shrink-0 items-center justify-between border-b border-line bg-background/75 px-4 shadow-[inset_0_1px_0_rgb(255_255_255/0.025)] md:h-[56px] md:px-8">
      <div className="flex items-center gap-4">
        <span className="text-[17px] font-semibold uppercase tracking-[0.2em] text-foreground">
          Athena
        </span>
        <span className="h-4 w-px bg-line-strong" />
      </div>

      <div className="flex items-center gap-4 md:gap-6">
        <span
          className="hud hidden text-[11px] font-medium text-muted-strong tabular-nums sm:block"
          title={`Local time · ${localZone}`}
        >
          {localDate} · {localTime}
        </span>

        <span className="flex items-center gap-2">
          <span className="motion-pulse h-1.5 w-1.5 rounded-full bg-primary shadow-[0_0_8px_rgba(180,243,66,0.7)]" />
          <span className="hud text-[11px] font-semibold text-foreground/90">
            Online
          </span>
        </span>

        <div ref={menuRef} className="relative">
          <button
            type="button"
            aria-label={menuOpen ? 'Fechar menu' : 'Abrir menu'}
            aria-expanded={menuOpen}
            aria-controls="header-menu"
            onClick={() => setMenuOpen((open) => !open)}
            className="flex w-6 flex-col items-end gap-[5px] py-1 text-muted-strong transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary/60"
          >
            <span className="h-px w-6 bg-current" />
            <span className="h-px w-3.5 bg-current" />
          </button>

          {menuOpen && (
            <div
              id="header-menu"
              className="motion-rise absolute right-0 top-[calc(100%+17px)] z-30 w-64 border border-line bg-[#0a0e0d]/90 p-2 shadow-[inset_0_1px_0_rgb(255_255_255/0.04),0_18px_40px_rgba(0,0,0,0.55)] backdrop-blur-md"
            >
              <p className="hud px-3 pb-2.5 pt-1.5 text-[11px] font-medium text-muted-strong">
                Navigation
              </p>

              {navItems.map(({ to, label, icon: Icon }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={to === '/'}
                  onClick={() => setMenuOpen(false)}
                  className={({ isActive }) =>
                    cn(
                      'flex items-center gap-3 px-3 py-2.5 text-[13.5px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary/60',
                      isActive
                        ? 'text-primary'
                        : 'text-muted-strong hover:text-foreground',
                    )
                  }
                >
                  <Icon className="h-4 w-4" strokeWidth={1.7} />
                  {label}
                </NavLink>
              ))}

              <p className="mt-1.5 border-t border-line px-3 pb-1 pt-3 text-[11.5px] leading-snug text-muted-strong">
                Placeholder sections are not saved in this version.
              </p>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
