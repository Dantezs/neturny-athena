const test = require('node:test');
const assert = require('node:assert/strict');
const { PrismaXpLedgerRepository } = require('../dist/server/xp-ledger-repository.js');

function fakePrisma() {
  const rows = [];
  let nextId = 1;
  return {
    rows,
    xpLedgerEntry: {
      async create({ data }) {
        if (rows.some((row) => row.userId === data.userId && row.idempotencyKey === data.idempotencyKey)) {
          const error = new Error('duplicate idempotency key');
          error.code = 'P2002';
          throw error;
        }
        const row = { ...data, id: `row-${nextId++}`, createdAt: new Date(nextId) };
        rows.push(row);
        return row;
      },
      async findUnique({ where }) {
        const { userId, idempotencyKey } = where.userId_idempotencyKey;
        return rows.find((row) => row.userId === userId && row.idempotencyKey === idempotencyKey) ?? null;
      },
      async findMany({ where, take, cursor, skip }) {
        const selected = rows
          .filter((row) => row.userId === where.userId)
          .slice()
          .reverse();
        const cursorIndex = cursor ? selected.findIndex((row) => row.id === cursor.id) : -1;
        return selected.slice(cursor ? cursorIndex + (skip ?? 0) : 0, (cursor ? cursorIndex + (skip ?? 0) : 0) + take);
      },
      async aggregate({ where }) {
        const selected = rows.filter((row) => row.userId === where.userId);
        return {
          _sum: { delta: selected.reduce((sum, row) => sum + row.delta, 0) || null },
          _count: { _all: selected.length },
        };
      },
    },
  };
}

test('append is idempotent per user and returns the original entry', async () => {
  const prisma = fakePrisma();
  const repository = new PrismaXpLedgerRepository(prisma);
  const first = await repository.append('user-a', 'activity-1', { eventType: 'server-event', delta: 12 });
  const retry = await repository.append('user-a', 'activity-1', { eventType: 'server-event', delta: 99 });

  assert.equal(prisma.rows.length, 1);
  assert.deepEqual(retry, first);
  assert.equal(retry.delta, 12);
});

test('same idempotency key is isolated by user and reads are user-scoped', async () => {
  const prisma = fakePrisma();
  const repository = new PrismaXpLedgerRepository(prisma);
  await repository.append('user-a', 'same-key', { eventType: 'event', delta: 3 });
  await repository.append('user-b', 'same-key', { eventType: 'event', delta: 8 });

  assert.deepEqual((await repository.list('user-a', { limit: 10 })).entries.map((entry) => entry.userId), ['user-a']);
  assert.deepEqual((await repository.list('user-b', { limit: 10 })).entries.map((entry) => entry.userId), ['user-b']);
  assert.equal(prisma.rows.length, 2);
});

test('list cursor pages advance without duplicate or skipped entries', async () => {
  const repository = new PrismaXpLedgerRepository(fakePrisma());
  for (let i = 1; i <= 5; i++) {
    await repository.append('user-a', `key-${i}`, { eventType: 'event', delta: i });
  }
  const first = await repository.list('user-a', { limit: 2 });
  const second = await repository.list('user-a', { limit: 2, cursor: first.nextCursor });
  const third = await repository.list('user-a', { limit: 2, cursor: second.nextCursor });

  assert.deepEqual(first.entries.map((entry) => entry.id), ['row-5', 'row-4']);
  assert.deepEqual(second.entries.map((entry) => entry.id), ['row-3', 'row-2']);
  assert.deepEqual(third.entries.map((entry) => entry.id), ['row-1']);
  assert.equal(first.nextCursor, 'row-4');
  assert.equal(second.nextCursor, 'row-2');
  assert.equal(third.nextCursor, null);
});

test('totals include every stored delta and remain user-scoped', async () => {
  const repository = new PrismaXpLedgerRepository(fakePrisma());
  await repository.append('user-a', 'one', { eventType: 'event', delta: 3 });
  await repository.append('user-a', 'two', { eventType: 'event', delta: -1 });
  await repository.append('user-b', 'one', { eventType: 'event', delta: 500 });
  assert.deepEqual(await repository.totals('user-a'), { totalXp: 2, ledgerEntryCount: 2 });
});
