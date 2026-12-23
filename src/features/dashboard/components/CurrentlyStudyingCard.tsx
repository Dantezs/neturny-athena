import { Link } from 'react-router-dom'
import { ChevronRight, Play } from 'lucide-react'
import type { CurrentStudy } from '../../../domain/dashboard'
import { CardHeader } from './CardHeader'
import { MemoryLayersGraphic } from './MemoryLayersGraphic'

type CurrentlyStudyingCardProps = {
  study: CurrentStudy
}

export function CurrentlyStudyingCard({ study }: CurrentlyStudyingCardProps) {
  const { language } = study

  return (
    <article
      className="card-surface motion-rise flex min-w-0 flex-col p-4 transition-colors duration-300 hover:border-line-strong/80 sm:p-5"
      style={{ animationDelay: '40ms' }}
    >
      <CardHeader
        title="Currently Studying"
        right={
          <span className="hud text-[13px] font-semibold tracking-[0.08em] text-foreground tabular-nums">
            {study.progress}%
          </span>
        }
      />

      <div className="mt-4 h-[3px] w-full bg-line">
        <div
          className="motion-progress h-full bg-primary shadow-[0_0_10px_rgb(180_243_66/0.35)]"
          style={{ width: `${study.progress}%`, animationDelay: '160ms' }}
        />
      </div>

      <div className="mt-7 flex flex-1 flex-col gap-7 md:flex-row md:items-center md:gap-0">
        {/* Badge da linguagem */}
        <div className="relative flex shrink-0 items-center gap-5 md:w-[170px] md:flex-col md:justify-center md:gap-3.5 md:border-r md:border-line md:py-4">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute left-10 top-1/2 hidden h-28 w-28 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/[0.055] blur-2xl md:block"
          />
          <span className="relative text-[74px] font-bold leading-none tracking-[-0.03em] text-foreground lg:text-[82px]">
            {language.code}
          </span>
          <span className="hud relative text-[11px] font-semibold leading-tight tracking-[0.1em] text-muted-strong">
            {language.category.join(' ')}
          </span>
        </div>

        {/* Conteúdo */}
        <div className="flex min-w-0 flex-1 flex-col items-start md:pl-7">
          <span className="hud text-[11px] font-semibold tracking-[0.12em] text-muted-strong">
            {study.moduleLabel}
          </span>
          <h3 className="mt-2 text-[22px] font-semibold leading-tight text-foreground lg:text-[25px]">
            {study.title}
          </h3>
          <p className="sr-only">{study.description}</p>

          <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2">
            <Link
              to="/paths"
              aria-label={`Continue lesson: ${study.title}`}
              className="inline-flex h-11 items-center gap-2.5 bg-primary px-5 text-background shadow-[inset_0_1px_0_rgb(255_255_255/0.28)] transition-[background-color,transform] duration-200 hover:bg-primary-soft active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a0e0d]"
            >
              <Play className="h-3 w-3 fill-current" />
              <span className="hud text-[11.5px] font-semibold tracking-[0.12em]">
                Continue Lesson
              </span>
              <ChevronRight className="ml-1 h-4 w-4" />
            </Link>
          </div>
        </div>

        <MemoryLayersGraphic className="mx-auto hidden w-[160px] shrink-0 xl:block xl:w-[184px]" />
      </div>
    </article>
  )
}
