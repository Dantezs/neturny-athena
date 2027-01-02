import type { DashboardSummary } from '../src/types/dashboard';

/**
 * Dashboard data access boundary. The current schema has no persisted sources
 * for these metrics, so the default provider intentionally reports them as
 * unavailable instead of manufacturing empty values.
 */
export interface DashboardSummaryProvider {
  getSummary(userId: string): Promise<DashboardSummary>;
}

const unavailable = (reason: 'source_not_implemented' | 'rule_pending') => ({
  status: 'unavailable' as const,
  reason,
});

export class UnimplementedDashboardSummaryProvider implements DashboardSummaryProvider {
  async getSummary(_userId: string) {
    return {
      generatedAt: new Date().toISOString(),
      metrics: {
        studyMinutes: unavailable('source_not_implemented'),
        completedKnowledge: unavailable('source_not_implemented'),
        activeTrails: unavailable('source_not_implemented'),
        reviewsDue: unavailable('rule_pending'),
        xpTotal: unavailable('source_not_implemented'),
      },
    };
  }
}
