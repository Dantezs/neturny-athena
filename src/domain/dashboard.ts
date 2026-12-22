export type StudyLanguage = {
  code: string
  category: string[]
}

export type CurrentStudy = {
  id: string
  language: StudyLanguage
  moduleLabel: string
  title: string
  description: string
  progress: number
}

export type KnowledgeMapNode = {
  id: string
  lines: string[]
  dot: 'primary' | 'light'
}

export type KnowledgeMapData = {
  currentNodeId: string
  currentCode: string
  currentLabel: string
  nodes: KnowledgeMapNode[]
}

export type WeeklyActivityDay = {
  id: string
  label: string
  height: number
  minutes: number
  active?: boolean
}

export type WeeklyActivity = {
  days: WeeklyActivityDay[]
  totalMinutes: number
  trend: string
}

export type NextInSequence = {
  id: string
  title: string
  description: string
  estimatedMinutes: number
}

export type ActivityKind = 'completed' | 'viewed' | 'note'

export type RecentActivity = {
  id: string
  kind: ActivityKind
  text: string
  occurredAt: number
}

export type DashboardData = {
  currentStudy: CurrentStudy
  knowledgeMap: KnowledgeMapData
  weeklyActivity: WeeklyActivity
  nextInSequence: NextInSequence
  recentActivity: RecentActivity[]
}

export function formatDuration(totalMinutes: number) {
  const hours = Math.floor(totalMinutes / 60)
  const minutes = totalMinutes % 60
  return hours > 0 ? `${hours}h ${minutes.toString().padStart(2, '0')}m` : `${minutes}m`
}

export function formatRelativeTime(occurredAt: number, now: number) {
  const diffMs = Math.max(0, now - occurredAt)
  const minutes = Math.floor(diffMs / 60_000)

  if (minutes < 1) return 'now'
  if (minutes < 60) return `${minutes}m ago`

  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`

  return `${Math.floor(hours / 24)}d ago`
}

export function formatLocalDate(date: Date) {
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date)
}

export function formatLocalTime(date: Date) {
  return new Intl.DateTimeFormat('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(date)
}
