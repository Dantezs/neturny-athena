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

export type KnowledgeStatus = 'mastered' | 'in-progress' | 'available' | 'locked'

export type KnowledgeTrail = {
  id: string
  label: string
  description: string
}

export type KnowledgeNode = {
  id: string
  label: string
  summary: string
  trailId: string
  /** Posição relativa (0–100) dentro da carta celeste. */
  x: number
  y: number
  mastery: number
  status: KnowledgeStatus
}

export type KnowledgeEdge = {
  from: string
  to: string
}

export type KnowledgeMapData = {
  currentNodeId: string
  trails: KnowledgeTrail[]
  nodes: KnowledgeNode[]
  edges: KnowledgeEdge[]
}

export type DailyActivity = {
  /** Data local no formato YYYY-MM-DD. */
  dateKey: string
  minutes: number
}

export type Goals = {
  dailyMinutes: number
  weeklyMinutes: number
}

export type ActivityLevel = 0 | 1 | 2 | 3 | 4

export type ConsistencyCell = {
  dateKey: string
  minutes: number
  level: ActivityLevel
  isToday: boolean
  isFuture: boolean
}

export type ConsistencyWeek = {
  startKey: string
  monthLabel: string | null
  cells: ConsistencyCell[]
}

export type ConsistencySummary = {
  todayMinutes: number
  weekMinutes: number
  weekGoalPercent: number
  dailyGoalPercent: number
  currentStreak: number
}

export type ActiveProjectStepStatus = 'done' | 'active' | 'todo'

export type ActiveProjectStep = {
  id: string
  label: string
  status: ActiveProjectStepStatus
}

export type ActiveProject = {
  id: string
  title: string
  description: string
  steps: ActiveProjectStep[]
}

export type LogbookKind = 'learning' | 'difficulty' | 'question'

export type LogbookEntry = {
  id: string
  kind: LogbookKind
  text: string
  createdAt: number
}

export type ReviewItem = {
  id: string
  title: string
  dueAt: number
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
  dailyActivity: DailyActivity[]
  goals: Goals
  activeProject: ActiveProject
  logbook: LogbookEntry[]
  reviews: ReviewItem[]
  nextInSequence: NextInSequence
  recentActivity: RecentActivity[]
}

export function clampPercent(value: number) {
  return Math.min(100, Math.max(0, value))
}

export function getRemainingPercent(progress: number) {
  return clampPercent(100 - progress)
}

export function formatDuration(totalMinutes: number) {
  const safeMinutes = Math.max(0, Math.round(totalMinutes))
  const hours = Math.floor(safeMinutes / 60)
  const minutes = safeMinutes % 60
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

/** Chave de data local (YYYY-MM-DD), independente de UTC. */
export function toLocalDateKey(date: Date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

/** Cria uma data local ao meio-dia para evitar saltos de horário de verão. */
export function dateFromLocalKey(dateKey: string) {
  const [year, month, day] = dateKey.split('-').map(Number)
  return new Date(year, (month ?? 1) - 1, day ?? 1, 12, 0, 0, 0)
}

export function addLocalDays(date: Date, days: number) {
  return new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate() + days,
    12,
    0,
    0,
    0,
  )
}

/** Segunda-feira da semana local da data informada. */
export function getWeekStart(date: Date) {
  const dayIndex = (date.getDay() + 6) % 7
  return addLocalDays(date, -dayIndex)
}

function formatShortDate(dateKey: string) {
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  }).format(dateFromLocalKey(dateKey))
}

export function formatCellDate(dateKey: string) {
  return formatShortDate(dateKey)
}

function sumMinutesByDate(days: DailyActivity[]) {
  const totals = new Map<string, number>()
  for (const day of days) {
    totals.set(day.dateKey, (totals.get(day.dateKey) ?? 0) + day.minutes)
  }
  return totals
}

export function getMinutesForDate(days: DailyActivity[], dateKey: string) {
  return sumMinutesByDate(days).get(dateKey) ?? 0
}

function getActivityLevel(minutes: number, dailyGoal: number): ActivityLevel {
  if (minutes <= 0) return 0
  if (dailyGoal <= 0) return 4
  const ratio = minutes / dailyGoal
  if (ratio < 0.5) return 1
  if (ratio < 1) return 2
  if (ratio < 1.5) return 3
  return 4
}

/**
 * Monta a grade de constância de 12 semanas (colunas = semanas, linhas = seg–dom).
 * Dias futuros da semana atual aparecem como células vazias.
 */
export function buildConsistencyGrid(
  days: DailyActivity[],
  goals: Goals,
  now: Date,
  weekCount = 12,
): ConsistencyWeek[] {
  const todayKey = toLocalDateKey(now)
  const totals = sumMinutesByDate(days)
  const currentWeekStart = getWeekStart(now)
  const firstWeekStart = addLocalDays(currentWeekStart, -(weekCount - 1) * 7)
  const monthFormatter = new Intl.DateTimeFormat('en-US', { month: 'short' })
  const weeks: ConsistencyWeek[] = []
  let previousMonth = -1

  for (let weekIndex = 0; weekIndex < weekCount; weekIndex++) {
    const weekStart = addLocalDays(firstWeekStart, weekIndex * 7)
    const month = weekStart.getMonth()
    const monthLabel =
      month !== previousMonth ? monthFormatter.format(weekStart) : null
    previousMonth = month

    const cells: ConsistencyCell[] = []
    for (let dayIndex = 0; dayIndex < 7; dayIndex++) {
      const date = addLocalDays(weekStart, dayIndex)
      const dateKey = toLocalDateKey(date)
      const isFuture = dateKey > todayKey
      const minutes = isFuture ? 0 : (totals.get(dateKey) ?? 0)
      cells.push({
        dateKey,
        minutes,
        level: isFuture ? 0 : getActivityLevel(minutes, goals.dailyMinutes),
        isToday: dateKey === todayKey,
        isFuture,
      })
    }

    weeks.push({ startKey: toLocalDateKey(weekStart), monthLabel, cells })
  }

  return weeks
}

export function getConsistencySummary(
  days: DailyActivity[],
  goals: Goals,
  now: Date,
): ConsistencySummary {
  const totals = sumMinutesByDate(days)
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12)
  const todayKey = toLocalDateKey(today)
  const todayMinutes = totals.get(todayKey) ?? 0

  const weekStart = getWeekStart(today)
  let weekMinutes = 0
  for (let offset = 0; offset < 7; offset++) {
    const key = toLocalDateKey(addLocalDays(weekStart, offset))
    if (key > todayKey) break
    weekMinutes += totals.get(key) ?? 0
  }

  // Constância: dias consecutivos que bateram a meta. Se hoje ainda está em
  // andamento, considera a sequência encerrada ontem.
  const meetsGoal = (key: string) =>
    (totals.get(key) ?? 0) >= goals.dailyMinutes && (totals.get(key) ?? 0) > 0

  let cursor = meetsGoal(todayKey) ? today : addLocalDays(today, -1)
  let currentStreak = 0
  while (meetsGoal(toLocalDateKey(cursor))) {
    currentStreak += 1
    cursor = addLocalDays(cursor, -1)
    if (currentStreak > 366) break
  }

  return {
    todayMinutes,
    weekMinutes,
    weekGoalPercent:
      goals.weeklyMinutes > 0
        ? Math.round((weekMinutes / goals.weeklyMinutes) * 100)
        : 0,
    dailyGoalPercent:
      goals.dailyMinutes > 0
        ? Math.round((todayMinutes / goals.dailyMinutes) * 100)
        : 0,
    currentStreak,
  }
}

export function getProjectProgress(project: ActiveProject) {
  const total = project.steps.length
  const done = project.steps.filter((step) => step.status === 'done').length
  return {
    done,
    total,
    percent: total > 0 ? Math.round((done / total) * 100) : 0,
    activeStep: project.steps.find((step) => step.status === 'active') ?? null,
  }
}

export type ReviewSummary = {
  pending: ReviewItem[]
  next: ReviewItem | null
}

/** Revisões vencidas (dueAt <= now), ordenadas da mais antiga para a mais recente. */
export function getReviewSummary(reviews: ReviewItem[], now: number): ReviewSummary {
  const sorted = [...reviews].sort((a, b) => a.dueAt - b.dueAt)
  return {
    pending: sorted.filter((review) => review.dueAt <= now),
    next: sorted.find((review) => review.dueAt > now) ?? null,
  }
}

export type GraphConnections = {
  prerequisites: KnowledgeNode[]
  unlocks: KnowledgeNode[]
  neighbors: Set<string>
}

export function getNodeConnections(
  map: KnowledgeMapData,
  nodeId: string | null,
): GraphConnections {
  if (!nodeId) {
    return { prerequisites: [], unlocks: [], neighbors: new Set() }
  }

  const nodesById = new Map(map.nodes.map((node) => [node.id, node]))
  const prerequisites: KnowledgeNode[] = []
  const unlocks: KnowledgeNode[] = []
  const neighbors = new Set<string>([nodeId])

  for (const edge of map.edges) {
    if (edge.to === nodeId) {
      const node = nodesById.get(edge.from)
      if (node) {
        prerequisites.push(node)
        neighbors.add(node.id)
      }
    }
    if (edge.from === nodeId) {
      const node = nodesById.get(edge.to)
      if (node) {
        unlocks.push(node)
        neighbors.add(node.id)
      }
    }
  }

  return { prerequisites, unlocks, neighbors }
}

export function getTrailForNode(map: KnowledgeMapData, node: KnowledgeNode | null) {
  if (!node) return null
  return map.trails.find((trail) => trail.id === node.trailId) ?? null
}

export const knowledgeStatusLabels: Record<KnowledgeStatus, string> = {
  mastered: 'Mastered',
  'in-progress': 'In progress',
  available: 'Available',
  locked: 'Locked',
}

export const logbookKindLabels: Record<LogbookKind, string> = {
  learning: 'Learning',
  difficulty: 'Difficulty',
  question: 'Question',
}
