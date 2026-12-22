import { Link } from 'react-router-dom'
import { ChevronRight, CornerDownRight, Play } from 'lucide-react'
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
      className="card-surface motion-rise flex min-w-0 flex-col p-4 md:p-[18px]"
      style={{ animationDelay: '40ms' }}
    >
      <CardHeader
        title="Currently Studying"
        right={
          <span className="hud text-[10px] tracking-[0.14em] text-foreground/85">
            {study.progress}% Complete
          </span>
        }
      />

      <div className="mt-3 h-[2px] w-full bg-line">
        <div
          className="motion-progress h-full bg-primary"
          style={{ width: `${study.progress}%`, animationDelay: '160ms' }}
        />
      </div>

      <div className="mt-6 flex flex-1 flex-col gap-6 md:flex-row md:items-center md:gap-0">
        {/* Badge da linguagem */}
        <div className="flex shrink-0 items-center gap-5 md:w-[150px] md:flex-col md:justify-center md:gap-2.5 md:border-r md:border-line md:py-2">
          <span className="text-[64px] font-bold leading-none text-foreground">
            {language.code}
          </span>
          <div className="hud flex flex-col items-center gap-1 text-[8px] leading-[1.35] text-muted">
            <span className="flex items-center gap-1">
              {language.category[0]}
              <CornerDownRight className="h-2.5 w-2.5" />
            </span>
            <span>{language.category[1]}</span>
          </div>
        </div>

        {/* Conteúdo */}
        <div className="flex min-w-0 flex-1 flex-col items-start md:pl-6">
          <span className="hud text-[10px] tracking-[0.14em] text-muted-strong">
            {study.moduleLabel}
          </span>
          <h3 className="mt-1.5 text-[19px] font-medium leading-tight text-foreground lg:text-[20px]">
            {study.title}
          </h3>
          <p className="mt-2 max-w-[300px] text-[12px] leading-relaxed text-muted-strong/80">
            {study.description}
          </p>

          <Link
            to="/paths"
            aria-label={`Continue lesson: ${study.title}`}
            className="mt-3 inline-flex h-[30px] items-center gap-2 bg-primary px-3.5 text-background shadow-[inset_0_1px_0_rgb(255_255_255/0.28)] transition-[background-color,transform] duration-200 hover:bg-primary-soft active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a0e0d]"
          >
            <Play className="h-2.5 w-2.5 fill-current" />
            <span className="hud text-[10px] font-semibold tracking-[0.14em]">
              Continue Lesson
            </span>
            <ChevronRight className="ml-2 h-3 w-3" />
          </Link>
        </div>

        <MemoryLayersGraphic className="mx-auto hidden w-[124px] shrink-0 md:block lg:w-[136px]" />
      </div>
    </article>
  )
}
