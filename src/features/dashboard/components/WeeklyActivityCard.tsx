import { TrendingUp } from 'lucide-react'
import { cn } from '../../../lib/utils'
import { CardHeader } from './CardHeader'

// Dados demonstrativos temporários.
const days = [
  { label: 'Mon', height: 42 },
  { label: 'Tue', height: 96 },
  { label: 'Wed', height: 26 },
  { label: 'Thu', height: 70 },
  { label: 'Fri', height: 30 },
  { label: 'Sat', height: 42 },
  { label: 'Sun', height: 58, active: true },
]

export function WeeklyActivityCard() {
  return (
    <article className="card-surface flex min-w-0 flex-col p-4 md:p-[18px]">
      <CardHeader title="Weekly Activity" />

      <div className="mt-5 flex flex-1 flex-col justify-end gap-5 sm:flex-row sm:items-end sm:justify-between sm:gap-4">
        <div className="flex items-end gap-[9px]">
          {days.map((day) => (
            <div key={day.label} className="flex flex-col items-center gap-2">
              <div className="flex h-[70px] w-[18px] items-end">
                <div
                  className={cn(
                    'w-full',
                    day.active ? 'bg-primary' : 'bg-[#232a26]',
                  )}
                  style={{ height: `${day.height}%` }}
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
          <span className="text-[27px] font-medium leading-none tracking-tight text-foreground">
            6h 24m
          </span>
          <span className="hud mt-2.5 text-[8.5px] tracking-[0.16em] text-muted">
            This week
          </span>
          <span className="hud mt-2.5 flex items-center gap-1 text-[10px] tracking-[0.1em] text-primary">
            <TrendingUp className="h-3 w-3" />
            +12%
          </span>
        </div>
      </div>
    </article>
  )
}
