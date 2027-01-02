/**
 * XP is an append-only record. The persistence adapter owns the entry ID,
 * user scope and creation time; callers may only submit an event and delta.
 */
export interface XpLedgerEntry {
  readonly id: string;
  readonly userId: string;
  readonly eventType: string;
  readonly delta: number;
  readonly idempotencyKey: string;
  readonly metadata: Readonly<Record<string, unknown>> | null;
  readonly createdAt: Date;
}

export interface AppendXpLedgerEntry {
  readonly eventType: string;
  readonly delta: number;
  readonly metadata?: Readonly<Record<string, unknown>> | null;
}

export interface XpLedgerPage {
  readonly entries: readonly XpLedgerEntry[];
  /** Opaque cursor for the next page; null means the ledger is exhausted. */
  readonly nextCursor: string | null;
}

export interface XpLedgerTotals {
  readonly totalXp: number;
  readonly ledgerEntryCount: number;
}

/**
 * Every operation is explicitly scoped to an authenticated server-side user.
 * Implementations must enforce uniqueness of (userId, idempotencyKey).
 */
export interface XpLedgerRepository {
  append(
    userId: string,
    idempotencyKey: string,
    entry: AppendXpLedgerEntry,
  ): Promise<XpLedgerEntry>;
  list(
    userId: string,
    page: { readonly cursor?: string | null; readonly limit: number },
  ): Promise<XpLedgerPage>;
  totals(userId: string): Promise<XpLedgerTotals>;
}

export type XpAvailability = 'available' | 'pending' | 'unavailable';

export interface XpReadModel {
  readonly entries: readonly XpLedgerEntry[];
  readonly totalXp: number;
  readonly ledgerEntryCount: number;
  readonly nextCursor: string | null;
  readonly policy: {
    readonly status: 'pending';
    readonly reason: 'xp-policy-not-defined';
  };
  readonly grade: {
    readonly status: XpAvailability;
    readonly reason: 'grade-policy-not-defined';
  };
  readonly achievements: {
    readonly status: XpAvailability;
    readonly reason: 'achievement-policy-not-defined';
  };
}
