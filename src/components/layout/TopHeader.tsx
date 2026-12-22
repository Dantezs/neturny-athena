export function TopHeader() {
  return (
    <header className="flex h-14 shrink-0 items-center justify-between border-b border-line px-4 md:h-[56px] md:px-8">
      <div className="flex items-center gap-4">
        <span className="text-[15px] font-semibold uppercase tracking-[0.22em] text-foreground">
          Athena
        </span>
        <span className="h-4 w-px bg-line-strong" />
      </div>

      <div className="flex items-center gap-4 md:gap-6">
        <span className="hud hidden text-muted-strong sm:block">
          Mon, Dec 22, 2026
        </span>

        <span className="flex items-center gap-2">
          <span className="h-1.5 w-1.5 rounded-full bg-primary shadow-[0_0_8px_rgba(180,243,66,0.7)]" />
          <span className="hud text-muted-strong">Online</span>
        </span>

        <button
          type="button"
          aria-label="Abrir menu"
          className="flex w-6 flex-col items-end gap-[5px] py-1 text-muted-strong transition-colors hover:text-foreground"
        >
          <span className="h-px w-6 bg-current" />
          <span className="h-px w-3.5 bg-current" />
        </button>
      </div>
    </header>
  )
}
