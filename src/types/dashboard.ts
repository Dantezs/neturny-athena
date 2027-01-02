export type DashboardMetricUnavailableReason =
  | 'source_not_implemented'
  | 'rule_pending'
  | 'no_data';

export type DashboardMetric =
  | { status: 'available'; value: number }
  | { status: 'unavailable'; reason: DashboardMetricUnavailableReason };

export interface DashboardSummary {
  generatedAt: string;
  metrics: {
    studyMinutes: DashboardMetric;
    completedKnowledge: DashboardMetric;
    activeTrails: DashboardMetric;
    reviewsDue: DashboardMetric;
    xpTotal: DashboardMetric;
  };
}

export interface DashboardSummaryResponse {
  data: DashboardSummary;
}
