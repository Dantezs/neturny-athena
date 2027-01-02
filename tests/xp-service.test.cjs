const test = require('node:test');
const assert = require('node:assert/strict');
const { XpLedgerService } = require('../dist/server/xp-ledger-service.js');
const { XpReadModelService } = require('../dist/server/xp-read-model.js');

function fakeRepository(entries) {
  const calls = [];
  return {
    calls,
    async append(userId, idempotencyKey, entry) {
      calls.push({ method: 'append', userId, idempotencyKey, entry });
      return {
        ...entry,
        id: 'repository-owned-id',
        userId,
        idempotencyKey,
        createdAt: new Date('2027-01-01T00:00:00Z'),
        metadata: entry.metadata ?? null,
      };
    },
    async list(userId, page) {
      calls.push({ method: 'list', userId, page });
      return { entries: entries.filter((entry) => entry.userId === userId), nextCursor: null };
    },
    async totals(userId) {
      const scoped = entries.filter((entry) => entry.userId === userId);
      return {
        totalXp: scoped.reduce((total, entry) => total + entry.delta, 0),
        ledgerEntryCount: scoped.length,
      };
    },
  };
}

test('repository append contract scopes user and owns IDs; no caller totals/IDs', async () => {
  const repository = fakeRepository([]);
  const result = await new XpLedgerService(repository).append('user-a', 'event-1', {
    eventType: 'learning-event',
    delta: 7,
  });
  assert.equal(result.userId, 'user-a');
  assert.equal(result.id, 'repository-owned-id');
  assert.equal(repository.calls[0].userId, 'user-a');
  assert.equal(repository.calls[0].method, 'append');
  assert.equal('totalXp' in repository.calls[0].entry, false);
  assert.equal('id' in repository.calls[0].entry, false);
});

test('read model sums only persisted entries in authenticated user scope', async () => {
  const repository = fakeRepository([
    { userId: 'user-a', delta: 12 },
    { userId: 'user-a', delta: -2 },
    { userId: 'user-b', delta: 900 },
  ]);
  const result = await new XpReadModelService(repository).get('user-a', { limit: 20 });
  assert.equal(result.totalXp, 10);
  assert.equal(result.ledgerEntryCount, 2);
  assert.deepEqual(result.entries, [
    { userId: 'user-a', delta: 12 },
    { userId: 'user-a', delta: -2 },
  ]);
  assert.equal(result.policy.status, 'pending');
  assert.equal(result.grade.status, 'unavailable');
  assert.equal(result.achievements.status, 'unavailable');
});

test('read model returns the entries and cursor from each requested page', async () => {
  const firstPage = [{ id: 'entry-1', userId: 'user-a', delta: 4 }];
  const secondPage = [{ id: 'entry-2', userId: 'user-a', delta: 6 }];
  const repository = {
    async list(_userId, page) {
      return page.cursor === 'entry-1'
        ? { entries: secondPage, nextCursor: null }
        : { entries: firstPage, nextCursor: 'entry-1' };
    },
    async totals() {
      return { totalXp: 10, ledgerEntryCount: 2 };
    },
    async append() {
      throw new Error('not used');
    },
  };
  const service = new XpReadModelService(repository);

  const first = await service.get('user-a', { limit: 1 });
  const second = await service.get('user-a', { limit: 1, cursor: first.nextCursor });
  assert.deepEqual(first.entries, firstPage);
  assert.equal(first.nextCursor, 'entry-1');
  assert.deepEqual(second.entries, secondPage);
  assert.equal(second.nextCursor, null);
});

test('read model validates page limits before calling the repository', async () => {
  const repository = fakeRepository([]);
  const service = new XpReadModelService(repository);
  for (const limit of [0, -1, 101]) {
    await assert.rejects(service.get('user-a', { limit }), /Invalid ledger page limit/);
  }
  assert.equal(repository.calls.length, 0);
  const result = await service.get('user-a', { limit: 100 });
  assert.deepEqual(result.entries, []);
  assert.equal(repository.calls[0].method, 'list');
  assert.equal(repository.calls[0].page.limit, 100);
});

test('repository errors propagate without fabrication', async () => {
  const failure = new Error('storage unavailable');
  const repository = {
    async list() { throw failure; },
    async totals() { throw failure; },
    async append() { throw failure; },
  };
  await assert.rejects(
    new XpReadModelService(repository).get('user-a', { limit: 10 }),
    (error) => error === failure,
  );
  await assert.rejects(new XpLedgerService(repository).list('user-a', { limit: 10 }), (error) => error === failure);
});

test('ledger service validates page limits before listing and accepts the maximum', async () => {
  const repository = fakeRepository([]);
  const service = new XpLedgerService(repository);

  for (const limit of [0, -1, 101, 1.5]) {
    assert.throws(() => service.list('user-a', { limit }), /Invalid ledger page limit/);
  }
  assert.equal(repository.calls.length, 0);

  const result = await service.list('user-a', { limit: 100 });
  assert.deepEqual(result, { entries: [], nextCursor: null });
  assert.equal(repository.calls.length, 1);
  assert.equal(repository.calls[0].method, 'list');
  assert.equal(repository.calls[0].page.limit, 100);
});
