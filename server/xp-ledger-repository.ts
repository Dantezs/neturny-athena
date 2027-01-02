import type { Prisma, PrismaClient } from '@prisma/client';
import type {
  AppendXpLedgerEntry,
  XpLedgerEntry,
  XpLedgerPage,
  XpLedgerRepository,
  XpLedgerTotals,
} from '../src/types/xp';

export class PrismaXpLedgerRepository implements XpLedgerRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async append(
    userId: string,
    idempotencyKey: string,
    entry: AppendXpLedgerEntry,
  ): Promise<XpLedgerEntry> {
    try {
      return await this.prisma.xpLedgerEntry.create({
        data: {
          userId,
          idempotencyKey,
          eventType: entry.eventType,
          delta: entry.delta,
          metadata: (entry.metadata ?? {}) as Prisma.InputJsonValue,
        },
      }) as XpLedgerEntry;
    } catch (error) {
      if (!isUniqueConstraintError(error)) throw error;
      const existing = await this.prisma.xpLedgerEntry.findUnique({
        where: { userId_idempotencyKey: { userId, idempotencyKey } },
      });
      if (!existing) throw error;
      return existing as XpLedgerEntry;
    }
  }

  async list(
    userId: string,
    page: { readonly cursor?: string | null; readonly limit: number },
  ): Promise<XpLedgerPage> {
    const rows = await this.prisma.xpLedgerEntry.findMany({
      where: { userId },
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      take: page.limit + 1,
      ...(page.cursor ? { cursor: { id: page.cursor }, skip: 1 } : {}),
    });
    const hasMore = rows.length > page.limit;
    const entries = (hasMore ? rows.slice(0, page.limit) : rows) as XpLedgerEntry[];
    return {
      entries,
      nextCursor: hasMore ? entries[entries.length - 1]?.id ?? null : null,
    };
  }

  async totals(userId: string): Promise<XpLedgerTotals> {
    const result = await this.prisma.xpLedgerEntry.aggregate({
      where: { userId },
      _sum: { delta: true },
      _count: { _all: true },
    });
    return {
      totalXp: result._sum.delta ?? 0,
      ledgerEntryCount: result._count._all,
    };
  }
}

function isUniqueConstraintError(error: unknown): error is { code: string } {
  return typeof error === 'object' && error !== null && 'code' in error
    && (error as { code?: unknown }).code === 'P2002';
}
