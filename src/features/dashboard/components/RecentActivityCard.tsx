import { cn } from '../../../lib/utils'
import { CardHeader } from './CardHeader'

// Dados demonstrativos temporários.
const activities = [
  { text: 'Completed: Pointers and Arrays', time: '2h ago', active: true },
  { text: 'Viewed: C — Memory Models', time: '1d ago' },
  { text: 'Added note: malloc vs calloc', time: '1d ago' },
]

export function RecentActivityCard() {
  return (
    <article className="card-surface flex min-w-0 flex-col p-4 md:col-span-2 md:p-[18px] xl:col-span-1">
      <CardHeader title="Recent Activity" />

      <ul className="mt-4 flex flex-1 flex-col justify-center">
        {activities.map((activity, index) => (
          <li
            key={activity.text}
            className="relative flex items-center gap-3 py-[7px]"
          >
            {index < activities.length - 1 && (
              <span className="absolute left-[3px] top-[18px] h-[calc(100%-10px)] w-px bg-line-strong" />
            )}
            <span
              className={cn(
                'relative z-10 h-[7px] w-[7px] shrink-0 rounded-full',
                activity.active
                  ? 'bg-primary shadow-[0_0_6px_rgba(180,243,66,0.55)]'
                  : 'bg-node',
              )}
            />
            <span className="flex-1 text-[11px] leading-snug text-foreground/80">
              {activity.text}
            </span>
            <span className="hud shrink-0 text-[9px] tracking-[0.06em] text-muted">
              {activity.time}
            </span>
          </li>
        ))}
      </ul>
    </article>
  )
}
