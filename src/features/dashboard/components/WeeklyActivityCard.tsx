import { TrendingUp } from 'lucide-react'
import { cn } from '../../../lib/utils'
import type { WeeklyActivity } from '../../../domain/dashboard'
import { formatDuration } from '../../../domain/dashboard'
import { CardHeader } from './CardHeader'

type WeeklyActivityCardProps = {
  activity: WeeklyActivity
}

export function WeeklyActivityCard({ activity }: WeeklyActivityCardProps) {
  return (
    <article
      className="card-surface motion-rise flex min-w-0 flex-col p-4 md:p-[18px]"
      style={{ animationDelay: '140ms' }}
    >
      <CardHeader title="Weekly Activity" />

      <div className="mt-5 flex flex-1 flex-col justify-end gap-5 sm:flex-row sm:items-end sm:justify-between sm:gap-4">
        <div className="flex items-end gap-[9px]">
          {activity.days.map((day, index) => (
            <div key={day.id} className="flex flex-col items-center gap-2">
              <div className="flex h-[70px] w-[18px] items-end">
                <div
                  className={cn(
                    'motion-bar w-full',
                    day.active
                      ? 'bg-primary shadow-[inset_0_1px_0_rgb(255_255_255/0.32)]'
                      : 'bg-[#232a26] shadow-[inset_0_1px_0_rgb(255_255_255/0.035)]',
                  )}
                  style={{
                    height: `${day.height}%`,
                    animationDelay: `${260 + index * 55}ms`,
                  }}
                />
              </div>
              <span
                className={cn(
                  'hud text-[7.5px] tracking-[0.12em]',
                  day.active ? 'text-foreground/85' : 'text-muted',
                )}
              >
                {day.label}
              </span>
            </div>
          ))}
        </div>

        <div className="flex flex-col items-start pb-5">
          <span className="text-[27px] font-medium leading-none tracking-tight text-foreground tabular-nums">
            {formatDuration(activity.totalMinutes)}
          </span>
          <span className="hud mt-2.5 text-[8.5px] tracking-[0.16em] text-muted">
            This week
          </span>
          <span className="hud mt-2.5 flex items-center gap-1 text-[10px] tracking-[0.1em] text-primary">
            <TrendingUp className="h-3 w-3" />
            {activity.trend}
          </span>
        </div>
      </div>
    </article>
  )
}
