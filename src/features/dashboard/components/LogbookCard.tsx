import { useId, useState } from 'react'
import type { FormEvent } from 'react'
import { BookOpen, CircleHelp, Info, Plus, TriangleAlert } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { cn } from '../../../lib/utils'
import type { LogbookEntry, LogbookKind } from '../../../domain/dashboard'
import {
  formatRelativeTime,
  logbookKindLabels,
} from '../../../domain/dashboard'
import { CardHeader } from './CardHeader'

type LogbookCardProps = {
  entries: LogbookEntry[]
  now: number
  onAdd: (kind: LogbookKind, text: string) => string | null
}

type KindOption = {
  kind: LogbookKind
  icon: LucideIcon
  tone: string
  iconTone: string
}

const KIND_OPTIONS: KindOption[] = [
  {
    kind: 'learning',
    icon: BookOpen,
    tone: 'border-primary/50 bg-primary/[0.1] text-primary',
    iconTone: 'border-primary/40 bg-primary/[0.1] text-primary',
  },
  {
    kind: 'difficulty',
    icon: TriangleAlert,
    tone: 'border-[#e2b86b]/50 bg-[#e2b86b]/[0.1] text-[#edcb8b]',
    iconTone: 'border-[#e2b86b]/35 bg-[#e2b86b]/[0.09] text-[#edcb8b]',
  },
  {
    kind: 'question',
    icon: CircleHelp,
    tone: 'border-[#9cc4d9]/50 bg-[#9cc4d9]/[0.1] text-[#b6d7e9]',
    iconTone: 'border-[#9cc4d9]/35 bg-[#9cc4d9]/[0.09] text-[#b6d7e9]',
  },
]

const KIND_BY_ID = Object.fromEntries(
  KIND_OPTIONS.map((option) => [option.kind, option]),
) as Record<LogbookKind, KindOption>

export function LogbookCard({ entries, now, onAdd }: LogbookCardProps) {
  const inputId = useId()
  const [kind, setKind] = useState<LogbookKind>('learning')
  const [text, setText] = useState('')
  const [lastAddedId, setLastAddedId] = useState<string | null>(null)
  const [statusMessage, setStatusMessage] = useState('')

  const trimmed = text.trim()

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!trimmed) return

    const addedId = onAdd(kind, trimmed)
    if (!addedId) return

    setText('')
    setLastAddedId(addedId)
    setStatusMessage('Entry added to this session. It will not be saved after reload.')
  }

  return (
    <article
      className="card-surface motion-rise flex min-w-0 flex-col p-4 sm:p-5"
      style={{ animationDelay: '240ms' }}
    >
      <CardHeader
        title="Logbook"
        right={
          <span className="hud text-[13px] font-semibold tracking-[0.06em] text-foreground tabular-nums">
            {entries.length} entries
          </span>
        }
      />

      <div className="mt-3.5 flex items-center gap-2 border border-[#d8b56d]/25 bg-[#d8b56d]/[0.06] px-3 py-2 text-[12px] font-medium leading-snug text-[#e3cc9d]">
        <Info className="h-4 w-4 shrink-0" strokeWidth={1.9} />
        <span>Session only — not saved after reload.</span>
      </div>

      <form onSubmit={handleSubmit} className="mt-3.5">
        <div
          role="radiogroup"
          aria-label="Entry type"
          className="flex flex-wrap gap-2"
        >
          {KIND_OPTIONS.map((option) => {
            const Icon = option.icon
            const selected = kind === option.kind
            return (
              <button
                key={option.kind}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => setKind(option.kind)}
                className={cn(
                  'flex h-9 items-center gap-2 border px-3 text-[12px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary/60',
                  selected
                    ? option.tone
                    : 'border-line bg-transparent text-muted-strong hover:border-line-strong hover:text-foreground',
                )}
              >
                <Icon className="h-3.5 w-3.5" strokeWidth={1.9} />
                {logbookKindLabels[option.kind]}
              </button>
            )
          })}
        </div>

        <div className="mt-3 flex items-stretch gap-2">
          <label htmlFor={inputId} className="sr-only">
            New logbook entry
          </label>
          <input
            id={inputId}
            type="text"
            value={text}
            maxLength={160}
            autoComplete="off"
            onChange={(event) => setText(event.target.value)}
            placeholder="What did you learn or get stuck on?"
            className="h-11 min-w-0 flex-1 border border-line bg-background/70 px-3 text-[13.5px] text-foreground placeholder:text-muted focus:border-primary/60 focus:outline-none focus:ring-1 focus:ring-primary/35"
          />
          <button
            type="submit"
            disabled={!trimmed}
            aria-label="Add logbook entry"
            className="flex h-11 w-11 shrink-0 items-center justify-center border border-primary/70 bg-primary text-background transition-[background-color,transform,opacity] duration-200 hover:bg-primary-soft active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a0e0d] disabled:cursor-not-allowed disabled:border-line-strong disabled:bg-transparent disabled:text-muted disabled:opacity-70"
          >
            <Plus className="h-[18px] w-[18px]" strokeWidth={2.2} />
          </button>
        </div>
      </form>

      <ul className="thin-scroll mt-3 flex max-h-[220px] min-h-[132px] flex-1 flex-col overflow-y-auto pr-1">
        {entries.map((entry) => {
          const option = KIND_BY_ID[entry.kind]
          const Icon = option.icon
          return (
            <li
              key={entry.id}
              className={cn(
                'flex items-start gap-3 border-b border-line/70 px-1 py-2.5 last:border-b-0',
                entry.id === lastAddedId && 'motion-log',
              )}
            >
              <span
                aria-hidden="true"
                className={cn(
                  'mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border',
                  option.iconTone,
                )}
              >
                <Icon className="h-3.5 w-3.5" strokeWidth={1.9} />
              </span>
              <div className="flex min-w-0 flex-1 items-start justify-between gap-3">
                <p className="min-w-0 flex-1 break-words text-[13.5px] leading-snug text-foreground/95">
                  <span className="sr-only">
                    {logbookKindLabels[entry.kind]}:{' '}
                  </span>
                  {entry.text}
                </p>
                <span className="hud mt-0.5 shrink-0 text-[11px] font-medium tracking-[0.02em] text-muted-strong tabular-nums">
                  {formatRelativeTime(entry.createdAt, now)}
                </span>
              </div>
            </li>
          )
        })}
      </ul>

      <span role="status" aria-live="polite" className="sr-only">
        {statusMessage}
      </span>
    </article>
  )
}
