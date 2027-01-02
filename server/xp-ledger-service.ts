import type {
  AppendXpLedgerEntry,
  XpLedgerEntry,
  XpLedgerPage,
  XpLedgerRepository,
} from '../src/types/xp';
import { validateXpPageLimit } from './xp-page';

/**
 * Read-only application service. XP award policy is pending, so no public
 * operation here can grant, amend, or remove ledger entries.
 */
export class XpLedgerService {
  constructor(private readonly repository: XpLedgerRepository) {}

  append(
    authenticatedUserId: string,
    idempotencyKey: string,
    entry: AppendXpLedgerEntry,
  ): Promise<XpLedgerEntry> {
    if (!authenticatedUserId) throw new Error('Authenticated user is required');
    if (!idempotencyKey || idempotencyKey.length > 160) {
      throw new Error('Invalid ledger idempotency key');
    }
    if (!entry.eventType || entry.eventType.length > 120 || !Number.isInteger(entry.delta)) {
      throw new Error('Invalid ledger entry');
    }
    return this.repository.append(authenticatedUserId, idempotencyKey, entry);
  }

  list(
    authenticatedUserId: string,
    page: { readonly cursor?: string | null; readonly limit: number },
  ): Promise<XpLedgerPage> {
    if (!authenticatedUserId) throw new Error('Authenticated user is required');
    validateXpPageLimit(page.limit);
    return this.repository.list(authenticatedUserId, page);
  }
}
