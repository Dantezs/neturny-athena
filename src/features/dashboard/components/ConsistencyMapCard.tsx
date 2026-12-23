import { useRef, useState } from 'react'
import type { KeyboardEvent } from 'react'
import { CalendarDays, Flame } from 'lucide-react'
import { cn } from '../../../lib/utils'
import type { ConsistencyCell, DailyActivity, Goals } from '../../../domain/dashboard'
import {
  addLocalDays,
  buildConsistencyGrid,
  dateFromLocalKey,
  formatCellDate,
  formatDuration,
  getConsistencySummary,
  toLocalDateKey,
} from '../../../domain/dashboard'
import { CardHeader } from './CardHeader'

type ConsistencyMapCardProps = {
  days: DailyActivity[]
  goals: Goals
  now: number
}

const LEVEL_CLASSES: Record<ConsistencyCell['level'], string> = {
  0: 'border-[#19221e] bg-[#0e1412]',
  1: 'border-[#24361f] bg-[#1c2b19]',
  2: 'border-[#375223] bg-[#34501f]',
  3: 'border-[#587f2b] bg-[#5b8428]',
  4: 'border-primary/70 bg-primary shadow-[0_0_8px_rgb(180_243_66/0.35)]',
}

export function ConsistencyMapCard({ days, goals, now }: ConsistencyMapCardProps) {
  const nowDate = new Date(now)
  const weeks = buildConsistencyGrid(days, goals, nowDate)
  const summary = getConsistencySummary(days, goals, nowDate)
  const todayKey = toLocalDateKey(nowDate)

  const [focusKey, setFocusKey] = useState(todayKey)
  const [hoverKey, setHoverKey] = useState<string | null>(null)
  const cellRefs = useRef(new Map<string, HTMLButtonElement>())

  const cells = weeks.flatMap((week) => week.cells)
  const firstKey = cells[0]?.dateKey ?? todayKey
  const activeKey = hoverKey ?? focusKey
  const activeCell =
    cells.find((cell) => cell.dateKey === activeKey) ??
    cells.find((cell) => cell.dateKey === todayKey) ??
    cells[0]

  const handleCellKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
    cell: ConsistencyCell,
  ) => {
    const deltas: Record<string, number> = {
      ArrowLeft: -7,
      ArrowRight: 7,
      ArrowUp: -1,
      ArrowDown: 1,
    }
    const delta = deltas[event.key]
    if (!delta) return

    event.preventDefault()
    const targetDate = addLocalDays(dateFromLocalKey(cell.dateKey), delta)
    const targetKey = toLocalDateKey(targetDate)
    let nextKey = targetKey

    if (targetKey > todayKey) {
      // Fora da grade: mantém o foco no último dia disponível da coluna.
      if (event.key === 'ArrowRight') {
        nextKey = cell.dateKey
      } else {
        return
      }
    }
    if (targetKey < firstKey) return

    const target = cells.find((item) => item.dateKey === nextKey && !item.isFuture)
    if (!target) return

    setFocusKey(target.dateKey)
    cellRefs.current.get(target.dateKey)?.focus()
  }

  const activeMinutes = activeCell?.minutes ?? 0
  const activePercent =
    goals.dailyMinutes > 0
      ? Math.round((activeMinutes / goals.dailyMinutes) * 100)
      : 0

  return (
    <article
      className="card-surface motion-rise flex min-w-0 flex-col p-4 sm:p-5"
      style={{ animationDelay: '140ms' }}
    >
      <CardHeader
        title="Constancy Map"
        right={
          <span className="hud flex items-center gap-1.5 text-[13px] font-semibold tracking-[0.06em] text-primary">
            <Flame className="h-4 w-4 text-primary" strokeWidth={2} />
            {summary.currentStreak} day streak
          </span>
        }
      />

      <div className="mt-5 flex flex-wrap items-start gap-x-6 gap-y-4">
        <div className="shrink-0">
          <div className="grid grid-cols-[repeat(12,16px)] gap-[3px] sm:grid-cols-[repeat(12,18px)]">
            {weeks.map((week) => (
              <span
                key={week.startKey}
                className="hud h-4 text-[11px] font-semibold leading-none tracking-[0.04em] text-muted-strong"
              >
                {week.monthLabel ?? ''}
              </span>
            ))}
          </div>

          <div
            role="group"
            aria-label="Daily activity over the last 12 weeks. Use arrow keys to inspect days."
            className="mt-2 grid grid-cols-[repeat(12,16px)] gap-[3px] sm:grid-cols-[repeat(12,18px)]"
          >
            {weeks.map((week, weekIndex) => (
              <div key={week.startKey} className="flex flex-col gap-[3px]">
                {week.cells.map((cell, dayIndex) => {
                  if (cell.isFuture) {
                    return (
                      <span
                        key={cell.dateKey}
                        aria-hidden="true"
                        className="h-4 w-4 rounded-[3px] border border-dashed border-line-strong/80 sm:h-[18px] sm:w-[18px]"
                      />
                    )
                  }

                  const isActive = cell.dateKey === activeKey
                  const label =
                    cell.minutes > 0
                      ? `${formatCellDate(cell.dateKey)}: ${cell.minutes} minutes`
                      : `${formatCellDate(cell.dateKey)}: rest day`

                  return (
                    <button
                      key={cell.dateKey}
                      ref={(node) => {
                        if (node) {
                          cellRefs.current.set(cell.dateKey, node)
                        } else {
                          cellRefs.current.delete(cell.dateKey)
                        }
                      }}
                      type="button"
                      aria-label={label}
                      aria-current={cell.isToday ? 'date' : undefined}
                      tabIndex={cell.dateKey === focusKey ? 0 : -1}
                      onFocus={() => setFocusKey(cell.dateKey)}
                      onMouseEnter={() => setHoverKey(cell.dateKey)}
                      onMouseLeave={() => setHoverKey(null)}
                      onKeyDown={(event) => handleCellKeyDown(event, cell)}
                      style={{
                        animationDelay: `${(weekIndex * 7 + dayIndex) * 4}ms`,
                      }}
                      className={cn(
                        'motion-cell h-4 w-4 rounded-[3px] border transition-[transform,border-color] duration-150 hover:scale-110 focus-visible:scale-110 focus-visible:outline-none sm:h-[18px] sm:w-[18px]',
                        LEVEL_CLASSES[cell.level],
                        isActive && 'scale-110 brightness-125',
                        cell.isToday &&
                          'ring-1 ring-primary/80 ring-offset-2 ring-offset-[#0a0e0d]',
                        cell.dateKey === focusKey &&
                          'focus-visible:ring-1 focus-visible:ring-foreground/80',
                      )}
                    />
                  )
                })}
              </div>
            ))}
          </div>

          <div className="mt-3 flex items-center gap-2" aria-hidden="true">
            <div className="flex items-center gap-[3px]">
              {([0, 1, 2, 3, 4] as const).map((level) => (
                <span
                  key={level}
                  className={cn(
                    'h-2.5 w-2.5 rounded-[2px] border',
                    LEVEL_CLASSES[level],
                  )}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="flex min-w-[150px] flex-1 flex-col gap-4">
          <div>
            <div className="flex items-baseline gap-2.5">
              <span className="text-[32px] font-semibold leading-none tracking-[-0.02em] text-foreground tabular-nums sm:text-[34px]">
                <span className="sr-only">This week: </span>
                {formatDuration(summary.weekMinutes)}
              </span>
              <span className="hud text-[15px] font-semibold tracking-[0.02em] text-primary tabular-nums">
                {summary.weekGoalPercent}%
              </span>
            </div>
            <div className="mt-3 h-[3px] w-full overflow-hidden bg-line">
              <div
                className="motion-progress h-full bg-primary"
                style={{
                  width: `${Math.min(100, summary.weekGoalPercent)}%`,
                  animationDelay: '240ms',
                }}
              />
            </div>
            <p className="hud mt-2.5 text-[11px] font-medium tracking-[0.06em] text-muted-strong tabular-nums">
              Goal {formatDuration(goals.weeklyMinutes)}
            </p>
          </div>

          <div
            aria-live="polite"
            className="flex items-center gap-2.5 border border-line bg-background/60 px-3 py-2.5 text-[12.5px] font-medium leading-tight text-foreground/95"
          >
            <CalendarDays
              className="h-4 w-4 shrink-0 text-primary"
              strokeWidth={1.9}
            />
            {activeCell ? (
              <span className="truncate tabular-nums">
                {formatCellDate(activeCell.dateKey)} ·{' '}
                {activeMinutes > 0
                  ? `${activeMinutes} min · ${activePercent}%`
                  : 'Rest day'}
              </span>
            ) : (
              <span className="text-muted-strong">No activity yet</span>
            )}
          </div>
        </div>
      </div>
    </article>
  )
}
