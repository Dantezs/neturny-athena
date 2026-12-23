import { AthenaMark } from './AthenaMark'

export function StatusBar() {
  return (
    <footer className="flex h-12 shrink-0 items-center border-t border-line bg-background/60 shadow-[inset_0_1px_0_rgb(255_255_255/0.02)]">
      <div className="flex h-full w-14 items-center justify-center border-r border-line md:w-[72px]">
        <AthenaMark className="h-4 w-4 text-muted" />
      </div>

      <div className="flex shrink-0 items-center gap-2 px-4 md:px-8">
        <span className="text-[12.5px] font-medium text-foreground/90">
          Neturny Athena
        </span>
        <span className="hud text-[11px] font-medium leading-none text-muted-strong">
          v0.1.0
        </span>
      </div>

      <div className="hidden flex-1 items-center gap-3 pl-4 pr-6 sm:flex md:pl-8">
        <span className="h-px flex-1 bg-line-strong" />
        <span className="h-px w-6 bg-primary" />
      </div>
    </footer>
  )
}
