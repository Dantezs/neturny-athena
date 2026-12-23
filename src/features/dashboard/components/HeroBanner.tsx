import type { DashboardData } from '../../../domain/dashboard'
import {
  formatDuration,
  getConsistencySummary,
  getProjectProgress,
  getRemainingPercent,
  getReviewSummary,
} from '../../../domain/dashboard'
import { HeroOrbitLayer } from './HeroOrbitLayer'
import { MoonOrbitVisual } from './MoonOrbitVisual'

type HeroBannerProps = {
  data: DashboardData
  now: number
}

export function HeroBanner({ data, now }: HeroBannerProps) {
  const nowDate = new Date(now)
  const study = data.currentStudy
  const summary = getConsistencySummary(data.dailyActivity, data.goals, nowDate)
  const project = getProjectProgress(data.activeProject)
  const reviews = getReviewSummary(data.reviews, now)
  const remaining = getRemainingPercent(study.progress)
  const dailyGoalPercent = Math.max(0, summary.dailyGoalPercent)

  return (
    <section className="hero-surface relative isolate overflow-hidden border-b border-line">
      <div className="hud-grid relative h-[190px] sm:h-[215px] lg:h-[235px]">
        <div className="absolute inset-0 z-0">
          <MoonOrbitVisual />
        </div>

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20 bg-[linear-gradient(90deg,rgb(7_9_8/0.95)_0%,rgb(7_9_8/0.86)_32%,rgb(7_9_8/0.3)_58%,transparent_78%)] xl:hidden"
        />

        <div className="pointer-events-none relative z-30 flex h-full flex-col justify-between px-4 py-4 md:px-8 md:py-5">
          <div className="flex items-center gap-2">
            <span className="font-mono text-[13px] font-semibold text-foreground md:text-sm">01</span>
            <span className="font-mono text-[13px] font-medium text-muted-strong md:text-sm">/ 04</span>
            <span className="ml-2 h-px w-10 bg-line-strong md:ml-3 md:w-14" />
          </div>

          <div className="max-w-[290px] sm:max-w-[340px] lg:max-w-[330px] xl:max-w-[500px]">
            <div className="flex items-center gap-2">
              <span className="h-[2px] w-4 shrink-0 bg-primary" />
              <span className="hud truncate text-[11px] font-semibold tracking-[0.12em] text-primary">
                {study.moduleLabel}
              </span>
            </div>

            <h1 className="mt-1 text-[20px] font-semibold leading-[1.12] text-foreground sm:text-[23px] lg:text-[25px] xl:text-[28px]">
              {study.title}
            </h1>

            <div className="mt-3 flex items-end gap-3 sm:gap-5">
              <div className="shrink-0">
                <span className="block text-[34px] font-semibold leading-none tracking-[-0.02em] text-primary tabular-nums sm:text-[38px]">
                  {remaining}%
                </span>
                <span className="hud mt-1.5 block text-[11px] font-medium text-muted-strong">
                  To mastery
                </span>
              </div>

              <span className="mb-1 h-10 w-px shrink-0 bg-line-strong" />

              <div className="min-w-0">
                <div className="flex items-baseline gap-2">
                  <span className="text-[21px] font-semibold leading-none text-foreground tabular-nums sm:text-[24px]">
                    {dailyGoalPercent}%
                  </span>
                  <span className="hud text-[11px] font-medium text-muted-strong">
                    Daily goal
                  </span>
                </div>
                <div className="mt-2 h-[3px] w-28 overflow-hidden bg-white/10 sm:w-36">
                  <div
                    className="motion-progress h-full bg-primary"
                    style={{
                      width: `${Math.min(100, dailyGoalPercent)}%`,
                      animationDelay: '340ms',
                    }}
                  />
                </div>
                <span className="hud mt-1.5 block text-[11px] font-medium text-muted-strong tabular-nums">
                  {formatDuration(summary.todayMinutes)} of {formatDuration(data.goals.dailyMinutes)}
                </span>
              </div>
            </div>
          </div>
        </div>

        <HeroOrbitLayer
          weeklyMinutes={summary.weekMinutes}
          weeklyGoalMinutes={data.goals.weeklyMinutes}
          weeklyGoalPercent={summary.weekGoalPercent}
          streakDays={summary.currentStreak}
          projectTitle={data.activeProject.title}
          projectDone={project.done}
          projectTotal={project.total}
          projectPercent={project.percent}
          pendingReviews={reviews.pending.length}
          nextReviewTitle={reviews.next?.title ?? null}
          firstPendingReviewTitle={reviews.pending[0]?.title ?? null}
        />
      </div>
    </section>
  )
}
