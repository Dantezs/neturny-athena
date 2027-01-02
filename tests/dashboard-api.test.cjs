const argon2 = require('argon2');
const test = require('node:test');
const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const { buildApp } = require('../dist/server/app.js');

class TestRepository {
  constructor() {
    this.users = new Map();
    this.sessions = new Map();
  }
  async findUserByEmail(email) { return this.users.get(email) ?? null; }
  async createUser(email, passwordHash) {
    if (this.users.has(email)) throw Object.assign(new Error('duplicate'), { code: 'P2002' });
    const user = { id: `user-${this.users.size + 1}`, email, passwordHash };
    this.users.set(email, user);
    return user;
  }
  async createSession(userId, tokenHash, expiresAt) {
    this.sessions.set(tokenHash, { userId, expiresAt, revokedAt: null });
  }
  async findActiveSession(tokenHash, now) {
    const session = this.sessions.get(tokenHash);
    if (!session || session.revokedAt || session.expiresAt <= now) return null;
    const user = [...this.users.values()].find(({ id }) => id === session.userId);
    return user ? { ...session, user } : null;
  }
  async revokeSession(tokenHash, now) {
    const session = this.sessions.get(tokenHash);
    if (session) session.revokedAt = now;
  }
}

const origin = 'http://127.0.0.1:8123';
const config = {
  host: '127.0.0.1',
  port: 8123,
  nodeEnv: 'test',
  publicOrigin: origin,
  sessionTtlSeconds: 86400,
  databaseUrl: 'postgresql://test:test@127.0.0.1:5432/test',
};

<<<<<<< HEAD
async function login(app, repository, email) {
  await repository.createUser(email, await argon2.hash('correct-horse-battery'));
  const response = await app.inject({ method: 'POST', url: '/api/auth/login', headers: { origin, 'content-type': 'application/json' }, payload: { email, password: 'correct-horse-battery' } });
  assert.equal(response.statusCode, 200);
  return { userId: repository.users.get(email).id, cookie: response.cookies.find(({ name }) => name === 'athena_session').value };
=======
async function seedUser(repository, email) {
  const user = await repository.createUser(email, 'test-fixture-password-hash');
  const token = `fixture-${user.id}-session-token`;
  await repository.createSession(user.id, createHash('sha256').update(token).digest('hex'), new Date(Date.now() + 86400000));
  return { userId: user.id, cookie: token };
>>>>>>> auth-ui
}

test('dashboard summary requires an active session', async (t) => {
  const app = await buildApp({ config, authRepository: new TestRepository() });
  t.after(() => app.close());
  const response = await app.inject('/api/dashboard/summary?userId=someone-else');
  assert.equal(response.statusCode, 401);
  assert.equal(response.json().error.code, 'UNAUTHENTICATED');
});

test('dashboard provider receives only the authenticated user identity', async (t) => {
  const seen = [];
  const repository = new TestRepository();
  const app = await buildApp({
    config,
    authRepository: repository,
    dashboardSummaryProvider: {
      async getSummary(userId) {
        seen.push(userId);
        return { marker: userId };
      },
    },
  });
  t.after(() => app.close());
<<<<<<< HEAD
  const first = await login(app, repository, 'first@example.test');
  const second = await login(app, repository, 'second@example.test');
=======
  const first = await seedUser(repository, 'first@example.test');
  const second = await seedUser(repository, 'second@example.test');
>>>>>>> auth-ui
  const response = await app.inject({
    url: `/api/dashboard/summary?userId=${encodeURIComponent(second.userId)}`,
    headers: { cookie: `athena_session=${first.cookie}` },
  });
  assert.equal(response.statusCode, 200);
  assert.deepEqual(seen, [first.userId]);
  assert.deepEqual(response.json(), { data: { marker: first.userId } });
});

test('unimplemented metrics remain explicitly unavailable', async (t) => {
  const repository = new TestRepository();
  const app = await buildApp({ config, authRepository: repository });
  t.after(() => app.close());
<<<<<<< HEAD
  const user = await login(app, repository, 'unavailable@example.test');
=======
  const user = await seedUser(repository, 'unavailable@example.test');
>>>>>>> auth-ui
  const response = await app.inject({
    url: '/api/dashboard/summary',
    headers: { cookie: `athena_session=${user.cookie}` },
  });
  assert.equal(response.statusCode, 200);
  assert.match(response.json().data.generatedAt, /^\d{4}-\d\d-\d\dT/);
  for (const metric of Object.values(response.json().data.metrics)) {
    assert.equal(metric.status, 'unavailable');
    assert.ok(['source_not_implemented', 'rule_pending'].includes(metric.reason));
  }
  assert.equal(response.json().data.metrics.reviewsDue.reason, 'rule_pending');
  assert.equal(response.json().data.metrics.xpTotal.reason, 'source_not_implemented');
});

test('provider failures use the generic internal error response', async (t) => {
  const repository = new TestRepository();
  const app = await buildApp({
    config,
    authRepository: repository,
    dashboardSummaryProvider: { async getSummary() { throw new Error('private provider details'); } },
  });
  t.after(() => app.close());
<<<<<<< HEAD
  const user = await login(app, repository, 'failure@example.test');
=======
  const user = await seedUser(repository, 'failure@example.test');
>>>>>>> auth-ui
  const response = await app.inject({
    url: '/api/dashboard/summary',
    headers: { cookie: `athena_session=${user.cookie}` },
  });
  assert.equal(response.statusCode, 500);
  assert.equal(response.json().error.code, 'INTERNAL_ERROR');
  assert.doesNotMatch(response.body, /private provider details/);
});
