import type { DashboardSummary, DashboardSummaryResponse } from '../types/dashboard.js';

export async function getDashboardSummary(
  fetchImpl: typeof fetch = fetch,
): Promise<DashboardSummary> {
  const response = await fetchImpl('/api/dashboard/summary', {
    method: 'GET',
    credentials: 'same-origin',
    headers: { Accept: 'application/json' },
  });

  if (!response.ok) {
    throw new Error(`Dashboard summary request failed (${response.status})`);
  }

  const payload = (await response.json()) as DashboardSummaryResponse;
  if (!payload?.data?.metrics) {
    throw new Error('Dashboard summary response has an invalid shape');
  }
  return payload.data;
}
