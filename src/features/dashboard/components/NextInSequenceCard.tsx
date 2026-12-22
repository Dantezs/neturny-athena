import { Link } from 'react-router-dom'
import { ArrowRight, Clock } from 'lucide-react'
import type { NextInSequence } from '../../../domain/dashboard'
import { CardHeader } from './CardHeader'
import { TesseractVisual } from './TesseractVisual'

type NextInSequenceCardProps = {
  next: NextInSequence
}

export function NextInSequenceCard({ next }: NextInSequenceCardProps) {
  return (
    <article
      className="card-surface motion-rise flex min-w-0 flex-col p-4 md:p-[18px]"
      style={{ animationDelay: '190ms' }}
    >
      <CardHeader title="Next in Sequence" />

      <div className="mt-4 flex flex-1 items-center gap-4">
        <div className="relative h-16 w-16 shrink-0 sm:h-20 sm:w-20">
          <TesseractVisual />
        </div>

        <div className="min-w-0 flex-1">
          <h3 className="text-[17px] font-medium leading-tight text-foreground">
            {next.title}
          </h3>
          <p className="mt-1 text-[11px] leading-snug text-muted-strong/80">
            {next.description}
          </p>
          <div className="mt-3 flex items-center gap-1.5 text-muted">
            <Clock className="h-3 w-3" />
            <span className="hud text-[9px] tracking-[0.12em] tabular-nums">
              ~ {next.estimatedMinutes} min
            </span>
          </div>
        </div>

        <Link
          to="/paths"
          aria-label={`Open next in sequence: ${next.title}`}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-line-strong text-foreground/80 transition-[color,border-color,background-color,transform] duration-200 hover:border-primary hover:bg-white/[0.02] hover:text-primary active:scale-[0.97] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a0e0d]"
        >
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </article>
  )
}
