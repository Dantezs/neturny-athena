import { Check, Eye, SquarePen } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { cn } from '../../../lib/utils'
import type { ActivityKind, RecentActivity } from '../../../domain/dashboard'
import { formatRelativeTime } from '../../../domain/dashboard'
import { CardHeader } from './CardHeader'

type RecentActivityCardProps = {
  activities: RecentActivity[]
  now: number
}

const KIND_META: Record<ActivityKind, { icon: LucideIcon; tone: string }> = {
  completed: {
    icon: Check,
    tone: 'border-primary/50 bg-primary/[0.1] text-primary',
  },
  viewed: {
    icon: Eye,
    tone: 'border-line-strong bg-white/[0.035] text-foreground/85',
  },
  note: {
    icon: SquarePen,
    tone: 'border-[#9cc4d9]/40 bg-[#9cc4d9]/[0.08] text-[#b8d7e8]',
  },
}

export function RecentActivityCard({ activities, now }: RecentActivityCardProps) {
  return (
    <article
      className="card-surface motion-rise flex min-w-0 flex-col p-4 transition-colors duration-300 hover:border-line-strong/80 md:col-span-2 sm:p-5 xl:col-span-1"
      style={{ animationDelay: '300ms' }}
    >
      <CardHeader title="Recent Activity" />

      <ul className="mt-4 flex flex-1 flex-col justify-center">
        {activities.map((activity, index) => {
          const meta = KIND_META[activity.kind]
          const Icon = meta.icon

          return (
            <li
              key={activity.id}
              className="relative flex items-center gap-3.5 rounded-[2px] px-1.5 py-2.5 transition-colors hover:bg-white/[0.015]"
            >
              {index < activities.length - 1 && (
                <span
                  aria-hidden="true"
                  className="absolute left-[19px] top-[29px] h-[calc(100%-16px)] w-px bg-line-strong"
                />
              )}
              <span
                aria-hidden="true"
                className={cn(
                  'relative z-10 flex h-[26px] w-[26px] shrink-0 items-center justify-center rounded-full border',
                  meta.tone,
                )}
              >
                <Icon className="h-3 w-3" strokeWidth={2} />
                {index === 0 && (
                  <span className="motion-pulse absolute -right-0.5 -top-0.5 h-1 w-1 rounded-full bg-primary" />
                )}
              </span>
              <span className="min-w-0 flex-1 text-[13.5px] font-medium leading-snug text-foreground/95">
                {activity.text}
              </span>
              <span className="hud shrink-0 text-[11px] font-medium tracking-[0.02em] text-muted-strong tabular-nums">
                {formatRelativeTime(activity.occurredAt, now)}
              </span>
            </li>
          )
        })}
      </ul>
    </article>
  )
}
