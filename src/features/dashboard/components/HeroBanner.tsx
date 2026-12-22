import { MoonOrbitGraphic } from './MoonOrbitGraphic'

export function HeroBanner() {
  return (
    <section className="hud-grid relative isolate overflow-hidden border-b border-line">
      <div className="relative h-[190px] sm:h-[230px] md:h-[260px] xl:h-[290px]">
        <MoonOrbitGraphic />

        <div className="relative z-10 flex items-center gap-2 px-4 pt-6 md:px-8 md:pt-9">
          <span className="font-mono text-xs text-foreground md:text-sm">01</span>
          <span className="font-mono text-xs text-muted md:text-sm">/ 04</span>
          <span className="ml-3 h-px w-14 bg-line-strong md:w-20" />
        </div>
      </div>
    </section>
  )
}
