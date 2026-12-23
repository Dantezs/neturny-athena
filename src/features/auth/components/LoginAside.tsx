import { OrbitsGraphic } from './OrbitsGraphic'

export function LoginAside() {
  return (
    <aside className="athena-grid relative hidden min-h-[640px] flex-col justify-between overflow-hidden border-r border-line bg-backdrop px-8 py-8 min-[900px]:flex xl:px-12 xl:py-10">
      <OrbitsGraphic />

      <div className="relative text-[16px] font-semibold tracking-[0.2em]">ATHENA</div>

      <div className="relative max-w-[440px]">
        <div className="mb-3.5 flex items-center gap-2.5 font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-accent">
          <span aria-hidden="true" className="h-0.5 w-[18px] bg-accent" />
          Neturny Athena
        </div>
        <h2 className="m-0 mb-3 text-[36px] leading-[1.15] font-semibold tracking-[-0.025em]">
          Your knowledge,
          <br />
          mapped and moving forward.
        </h2>
        <p className="m-0 text-muted">Learning paths, projects and notes in one workspace.</p>
      </div>
    </aside>
  )
}
