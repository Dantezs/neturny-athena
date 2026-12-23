import type {
  ActiveProject,
  CurrentStudy,
  DailyActivity,
  DashboardData,
  Goals,
  KnowledgeMapData,
  LogbookEntry,
  RecentActivity,
  ReviewItem,
} from '../../domain/dashboard'
import { addLocalDays, toLocalDateKey } from '../../domain/dashboard'

function mulberry32(seed: number) {
  let state = seed
  return () => {
    state |= 0
    state = (state + 0x6d2b79f5) | 0
    let value = Math.imul(state ^ (state >>> 15), 1 | state)
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296
  }
}

/** Últimos dias com valores fixos para a demo ter uma leitura coerente de hoje. */
const RECENT_MINUTES = [64, 96, 112, 95, 102, 38, 0]

function createDailyActivity(now: Date): DailyActivity[] {
  const random = mulberry32(0x51a7e)
  const days: DailyActivity[] = []

  for (let offset = 83; offset >= 0; offset--) {
    const date = addLocalDays(now, -offset)
    const dateKey = toLocalDateKey(date)
    const fixed = RECENT_MINUTES[offset]
    let minutes: number

    if (fixed !== undefined) {
      minutes = fixed
    } else {
      const weekday = date.getDay()
      const isWeekend = weekday === 0 || weekday === 6
      const roll = random()

      if (roll < 0.1) {
        minutes = 0
      } else if (isWeekend) {
        minutes = Math.round(20 + random() * 55)
      } else {
        minutes = Math.round(42 + random() * 76)
      }
    }

    days.push({ dateKey, minutes })
  }

  return days
}

const currentStudy: CurrentStudy = {
  id: 'c-memory-pointers',
  language: {
    code: 'C',
    category: ['Programming', 'Language'],
  },
  moduleLabel: 'C — Memory & Pointers',
  title: 'Addressing, lifetime, ownership',
  description:
    'Understand how memory is allocated and managed in C, and how pointers give you control over it.',
  progress: 78,
}

const knowledgeMap: KnowledgeMapData = {
  currentNodeId: 'c',
  trails: [
    {
      id: 'systems',
      label: 'Systems',
      description: 'How machines and programs meet memory.',
    },
    {
      id: 'theory',
      label: 'Theory',
      description: 'Formal tools for reasoning about computation.',
    },
    {
      id: 'intelligence',
      label: 'Intelligence',
      description: 'Models that learn from data.',
    },
  ],
  nodes: [
    {
      id: 'architecture',
      label: 'Computer Architecture',
      summary: 'Registers, cache hierarchy and how instructions reach memory.',
      trailId: 'systems',
      x: 8,
      y: 30,
      mastery: 100,
      status: 'mastered',
    },
    {
      id: 'c',
      label: 'C — Memory & Pointers',
      summary: 'Addressing, object lifetime and who owns each allocation.',
      trailId: 'systems',
      x: 18,
      y: 62,
      mastery: 78,
      status: 'in-progress',
    },
    {
      id: 'operating-systems',
      label: 'Operating Systems',
      summary: 'Processes, virtual memory and scheduling.',
      trailId: 'systems',
      x: 18,
      y: 8,
      mastery: 0,
      status: 'available',
    },
    {
      id: 'data-structures',
      label: 'Data Structures',
      summary: 'Arrays, linked nodes and trade-offs in memory layout.',
      trailId: 'systems',
      x: 34,
      y: 46,
      mastery: 0,
      status: 'locked',
    },
    {
      id: 'networks',
      label: 'Computer Networks',
      summary: 'Packets, sockets and the layers that move data between hosts.',
      trailId: 'systems',
      x: 40,
      y: 18,
      mastery: 0,
      status: 'locked',
    },
    {
      id: 'discrete-math',
      label: 'Discrete Mathematics',
      summary: 'Sets, logic and proof techniques.',
      trailId: 'theory',
      x: 52,
      y: 30,
      mastery: 0,
      status: 'available',
    },
    {
      id: 'linear-algebra',
      label: 'Linear Algebra',
      summary: 'Vectors, matrices and the geometry behind transformations.',
      trailId: 'theory',
      x: 68,
      y: 10,
      mastery: 100,
      status: 'mastered',
    },
    {
      id: 'algorithms',
      label: 'Algorithms',
      summary: 'Correct procedures, complexity and the cost of choices.',
      trailId: 'theory',
      x: 62,
      y: 58,
      mastery: 0,
      status: 'locked',
    },
    {
      id: 'machine-learning',
      label: 'Machine Learning',
      summary: 'Models that improve from examples.',
      trailId: 'intelligence',
      x: 86,
      y: 40,
      mastery: 0,
      status: 'locked',
    },
    {
      id: 'ai-systems',
      label: 'AI Systems',
      summary: 'Serving, evaluating and governing learned models.',
      trailId: 'intelligence',
      x: 88,
      y: 72,
      mastery: 0,
      status: 'locked',
    },
  ],
  edges: [
    { from: 'architecture', to: 'c' },
    { from: 'c', to: 'data-structures' },
    { from: 'architecture', to: 'operating-systems' },
    { from: 'operating-systems', to: 'networks' },
    { from: 'architecture', to: 'discrete-math' },
    { from: 'discrete-math', to: 'algorithms' },
    { from: 'data-structures', to: 'algorithms' },
    { from: 'linear-algebra', to: 'machine-learning' },
    { from: 'algorithms', to: 'machine-learning' },
    { from: 'machine-learning', to: 'ai-systems' },
  ],
}

const goals: Goals = {
  dailyMinutes: 90,
  weeklyMinutes: 480,
}

const activeProject: ActiveProject = {
  id: 'mini-allocator',
  title: 'Build a tiny memory allocator',
  description:
    'A small arena allocator in C to practice alignment, lifetimes and ownership.',
  steps: [
    { id: 'heap-map', label: 'Map the heap layout', status: 'done' },
    { id: 'arena', label: 'Implement arena allocation', status: 'done' },
    { id: 'free-list', label: 'Add alignment and a free list', status: 'active' },
    { id: 'stress-tests', label: 'Write stress tests', status: 'todo' },
    { id: 'notes', label: 'Document the memory model', status: 'todo' },
  ],
}

function createLogbook(now: number): LogbookEntry[] {
  const minute = 60_000
  return [
    {
      id: 'log-1',
      kind: 'learning',
      text: 'Pointer arithmetic scales by the size of the pointed type.',
      createdAt: now - 35 * minute,
    },
    {
      id: 'log-2',
      kind: 'difficulty',
      text: 'Dangling pointers after realloc still feel easy to miss.',
      createdAt: now - 5 * 60 * minute,
    },
    {
      id: 'log-3',
      kind: 'question',
      text: 'When is calloc actually faster than malloc + memset?',
      createdAt: now - 26 * 60 * minute,
    },
  ]
}

function createReviews(now: number): ReviewItem[] {
  const hour = 3_600_000
  const day = 24 * hour
  return [
    { id: 'review-1', title: 'Memory layout · flashcards', dueAt: now - 2 * hour },
    { id: 'review-2', title: 'Pointer arithmetic · recall', dueAt: now - 22 * hour },
    { id: 'review-3', title: 'Stack vs heap · quiz', dueAt: now + 2 * day },
    { id: 'review-4', title: 'Struct padding · recall', dueAt: now + 5 * day },
  ]
}

function createRecentActivity(now: number): RecentActivity[] {
  const minute = 60_000
  return [
    {
      id: 'activity-pointers',
      kind: 'completed',
      text: 'Completed: Pointers and Arrays',
      occurredAt: now - 120 * minute,
    },
    {
      id: 'activity-memory',
      kind: 'viewed',
      text: 'Viewed: C — Memory Models',
      occurredAt: now - 24 * 60 * minute,
    },
    {
      id: 'activity-malloc',
      kind: 'note',
      text: 'Added note: malloc vs calloc',
      occurredAt: now - 26 * 60 * minute,
    },
  ]
}

/**
 * Conteúdo demonstrativo e temporário.
 * Mantido separado dos componentes para facilitar a futura troca por persistência.
 */
export function createDemoDashboard(now = Date.now()): DashboardData {
  const nowDate = new Date(now)

  return {
    currentStudy,
    knowledgeMap,
    dailyActivity: createDailyActivity(nowDate),
    goals,
    activeProject,
    logbook: createLogbook(now),
    reviews: createReviews(now),
    nextInSequence: {
      id: 'discrete-math',
      title: 'Discrete Mathematics',
      description: 'Sets, logic and proof techniques.',
      estimatedMinutes: 45,
    },
    recentActivity: createRecentActivity(now),
  }
}
