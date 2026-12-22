import { ArrowRight, Clock } from 'lucide-react'
import { CardHeader } from './CardHeader'
import { TesseractGraphic } from './TesseractGraphic'

export function NextInSequenceCard() {
  return (
    <article className="card-surface flex min-w-0 flex-col p-4 md:p-[18px]">
      <CardHeader title="Next in Sequence" />

      <div className="mt-4 flex flex-1 items-center gap-4">
        <TesseractGraphic className="h-16 w-16 shrink-0 sm:h-20 sm:w-20" />

        <div className="min-w-0 flex-1">
          <h3 className="text-[17px] font-medium leading-tight text-foreground">
            Discrete Mathematics
          </h3>
          <p className="mt-1 text-[11px] leading-snug text-muted-strong/80">
            Sets, logic and proof techniques.
          </p>
          <div className="mt-3 flex items-center gap-1.5 text-muted">
            <Clock className="h-3 w-3" />
            <span className="hud text-[9px] tracking-[0.12em]">~ 45 min</span>
          </div>
        </div>

        <button
          type="button"
          aria-label="Próximo conteúdo"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-line-strong text-foreground/80 transition-colors hover:border-primary hover:text-primary"
        >
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </article>
  )
}
