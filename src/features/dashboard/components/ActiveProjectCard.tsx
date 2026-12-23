import { Check } from 'lucide-react'
import { cn } from '../../../lib/utils'
import type { ActiveProject } from '../../../domain/dashboard'
import { getProjectProgress } from '../../../domain/dashboard'
import { CardHeader } from './CardHeader'

type ActiveProjectCardProps = {
  project: ActiveProject
}

export function ActiveProjectCard({ project }: ActiveProjectCardProps) {
  const progress = getProjectProgress(project)

  return (
    <article
      className="card-surface motion-rise flex min-w-0 flex-col p-4 sm:p-5"
      style={{ animationDelay: '190ms' }}
    >
      <CardHeader
        title="Active Project"
        right={
          <span
            className="hud text-[13px] font-semibold tracking-[0.06em] text-foreground tabular-nums"
            aria-label={`${progress.done} of ${progress.total} steps complete`}
          >
            {progress.done} / {progress.total}
          </span>
        }
      />

      <div className="mt-4 flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h3 className="text-[22px] font-semibold leading-tight text-foreground lg:text-[24px]">
            {project.title}
          </h3>
          <p className="sr-only">{project.description}</p>
        </div>

        <div
          className="relative flex h-[76px] w-[76px] shrink-0 items-center justify-center"
          aria-hidden="true"
        >
          <svg viewBox="0 0 76 76" className="h-full w-full -rotate-90">
            <circle
              cx="38"
              cy="38"
              r="31"
              fill="none"
              stroke="var(--color-line-strong)"
              strokeWidth="3"
            />
            <circle
              cx="38"
              cy="38"
              r="31"
              fill="none"
              stroke="var(--color-primary)"
              strokeWidth="3"
              pathLength="100"
              strokeDasharray={`${progress.percent} 100`}
              strokeLinecap="butt"
            />
          </svg>
          <span className="absolute text-[17px] font-semibold text-foreground tabular-nums">
            {progress.percent}%
          </span>
        </div>
      </div>

      <ol className="mt-5 flex flex-1 flex-col justify-center border-t border-line pt-4">
        {project.steps.map((step, index) => {
          const isDone = step.status === 'done'
          const isActive = step.status === 'active'

          return (
            <li
              key={step.id}
              className="relative flex items-center gap-3.5 py-[7px]"
            >
              {index < project.steps.length - 1 && (
                <span
                  aria-hidden="true"
                  className={cn(
                    'absolute left-[8px] top-[24px] h-[calc(100%-12px)] w-px',
                    isDone ? 'bg-primary/40' : 'bg-line-strong',
                  )}
                />
              )}

              <span
                aria-hidden="true"
                className={cn(
                  'relative z-10 flex h-[17px] w-[17px] shrink-0 items-center justify-center rounded-full border transition-colors',
                  isDone && 'border-primary/65 bg-primary/15 text-primary',
                  isActive &&
                    'border-primary bg-primary text-background shadow-[0_0_0_4px_rgb(180_243_66/0.14)]',
                  !isDone && !isActive && 'border-line-strong bg-[#0a0e0d] text-muted',
                )}
              >
                {isDone && <Check className="h-[10px] w-[10px]" strokeWidth={2.8} />}
                {isActive && (
                  <span className="motion-pulse h-[6px] w-[6px] rounded-full bg-background" />
                )}
              </span>

              <span
                className={cn(
                  'min-w-0 flex-1 text-[13.5px] leading-snug',
                  isDone && 'text-muted-strong',
                  isActive && 'font-semibold text-foreground',
                  step.status === 'todo' && 'text-muted',
                )}
              >
                {step.label}
              </span>

              {isActive && (
                <span className="hud shrink-0 text-[11px] font-semibold tracking-[0.12em] text-primary">
                  Now
                </span>
              )}
            </li>
          )
        })}
      </ol>
    </article>
  )
}
