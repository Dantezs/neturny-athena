import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import type { NextInSequence } from '../../../domain/dashboard'
import { CardHeader } from './CardHeader'
import { TesseractVisual } from './TesseractVisual'

type NextInSequenceCardProps = {
  next: NextInSequence
}

export function NextInSequenceCard({ next }: NextInSequenceCardProps) {
  return (
    <article
      className="card-surface motion-rise flex min-w-0 flex-col p-4 transition-colors duration-300 hover:border-line-strong/80 sm:p-5"
      style={{ animationDelay: '240ms' }}
    >
      <CardHeader
        title="Next in Sequence"
        right={
          <span className="hud text-[13px] font-semibold tracking-[0.06em] text-primary tabular-nums">
            ~ {next.estimatedMinutes} min
          </span>
        }
      />

      <div className="group mt-5 flex flex-1 items-center gap-4 sm:gap-5">
        <div className="relative h-[88px] w-[88px] shrink-0 sm:h-[100px] sm:w-[100px]">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-2 rounded-full bg-primary/[0.05] blur-xl"
          />
          <TesseractVisual />
        </div>

        <div className="min-w-0 flex-1">
          <h3 className="text-[22px] font-semibold leading-tight text-foreground lg:text-[24px]">
            {next.title}
          </h3>
          <p className="mt-2 text-[13.5px] leading-snug text-muted-strong">
            {next.description}
          </p>
        </div>

        <Link
          to="/paths"
          aria-label={`Open next in sequence: ${next.title}`}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-line-strong text-foreground transition-[color,border-color,background-color,transform] duration-200 hover:border-primary hover:bg-white/[0.025] hover:text-primary active:scale-[0.97] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a0e0d]"
        >
          <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
        </Link>
      </div>
    </article>
  )
}
