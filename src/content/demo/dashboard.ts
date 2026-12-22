import type { DashboardData } from '../../domain/dashboard'

/**
 * Conteúdo demonstrativo e temporário.
 * Mantido separado dos componentes para facilitar a futura troca por persistência.
 */
export function createDemoDashboard(now = Date.now()): DashboardData {
  const minute = 60_000

  return {
    currentStudy: {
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
    },
    knowledgeMap: {
      currentNodeId: 'c',
      currentCode: 'C',
      currentLabel: 'You are here',
      nodes: [
        { id: 'architecture', lines: ['Computer', 'Architecture'], dot: 'primary' },
        { id: 'os', lines: ['Operating', 'Systems'], dot: 'light' },
        { id: 'ai', lines: ['AI', 'Systems'], dot: 'primary' },
      ],
    },
    weeklyActivity: {
      days: [
        { id: 'mon', label: 'Mon', height: 42, minutes: 44 },
        { id: 'tue', label: 'Tue', height: 96, minutes: 102 },
        { id: 'wed', label: 'Wed', height: 26, minutes: 28 },
        { id: 'thu', label: 'Thu', height: 70, minutes: 76 },
        { id: 'fri', label: 'Fri', height: 30, minutes: 32 },
        { id: 'sat', label: 'Sat', height: 42, minutes: 44 },
        { id: 'sun', label: 'Sun', height: 58, minutes: 58, active: true },
      ],
      totalMinutes: 384,
      trend: '+12%',
    },
    nextInSequence: {
      id: 'discrete-math',
      title: 'Discrete Mathematics',
      description: 'Sets, logic and proof techniques.',
      estimatedMinutes: 45,
    },
    recentActivity: [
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
    ],
  }
}
