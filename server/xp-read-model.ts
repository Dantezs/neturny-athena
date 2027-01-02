import type { XpLedgerRepository, XpReadModel } from '../src/types/xp';
import { validateXpPageLimit } from './xp-page';

export class XpReadModelService {
  constructor(private readonly repository: XpLedgerRepository) {}

  async get(
    authenticatedUserId: string,
    page: { readonly cursor?: string | null; readonly limit: number },
  ): Promise<XpReadModel> {
    if (!authenticatedUserId) throw new Error('Authenticated user is required');
    validateXpPageLimit(page.limit);
    const [result, totals] = await Promise.all([
      this.repository.list(authenticatedUserId, page),
      this.repository.totals(authenticatedUserId),
    ]);
    return {
      entries: result.entries,
      totalXp: totals.totalXp,
      ledgerEntryCount: totals.ledgerEntryCount,
      nextCursor: result.nextCursor,
      policy: { status: 'pending', reason: 'xp-policy-not-defined' },
      grade: { status: 'unavailable', reason: 'grade-policy-not-defined' },
      achievements: {
        status: 'unavailable',
        reason: 'achievement-policy-not-defined',
      },
    };
  }
}
