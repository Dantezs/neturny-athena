const test = require('node:test');
const assert = require('node:assert/strict');
const argon2 = require('argon2');
const { buildApp } = require('../dist/server/app.js');
const { loadConfig } = require('../dist/server/env.js');

const origin = 'http://127.0.0.1:8123';

class TestRepository {
  constructor() {
    this.users = new Map();
    this.sessions = new Map();
  }

  async findUserByEmail(email) {
    return this.users.get(email) ?? null;
  }

  async createUser(email, passwordHash) {
    if (this.users.has(email)) throw Object.assign(new Error('duplicate'), { code: 'P2002' });
    const user = { id: `user-${this.users.size + 1}`, email, passwordHash };
    this.users.set(email, user);
    return user;
  }

  async createAccountWithSession(email, passwordHash, tokenHash, expiresAt) {
    const user = await this.createUser(email, passwordHash);
    this.sessions.set(tokenHash, { id: `session-${this.sessions.size + 1}`, userId: user.id, expiresAt, revokedAt: null });
    return user;
  }

  async createSession(userId, tokenHash, expiresAt) {
    this.sessions.set(tokenHash, { id: `session-${this.sessions.size + 1}`, userId, expiresAt, revokedAt: null });
  }

  async findActiveSession(tokenHash, now) {
    const session = this.sessions.get(tokenHash);
    if (!session || session.revokedAt || session.expiresAt <= now) return null;
    const user = [...this.users.values()].find((record) => record.id === session.userId);
    return user ? { ...session, user } : null;
  }

  async revokeSession(tokenHash, now) {
    const session = this.sessions.get(tokenHash);
    if (session) session.revokedAt = now;
  }
}

const config = (changes = {}) => ({
  host: '127.0.0.1',
  port: 8123,
  nodeEnv: 'test',
  publicOrigin: origin,
  registrationEnabled: false,
  sessionTtlSeconds: 86400,
  databaseUrl: 'postgresql://test:test@127.0.0.1:5432/test',
  ...changes,
});
const reqHeaders = { origin, 'content-type': 'application/json' };
const account = (email = 'person@example.test', password = 'correct-horse-battery') => ({ email, password });

test('environment validation is strict and registration defaults off', () => {
  const loaded = loadConfig({
    NODE_ENV: 'test',
    DATABASE_URL: 'postgresql://u:p@127.0.0.1:5432/db?schema=public',
  });
  assert.equal(loaded.registrationEnabled, false);
  assert.throws(() => loadConfig({ DATABASE_URL: 'sqlite:bad' }), /PostgreSQL URL/);
  assert.throws(() => loadConfig({ DATABASE_URL: 'postgresql://u:p@host/db', PORT: '70000' }), /PORT/);
  assert.throws(() => loadConfig({ DATABASE_URL: 'postgresql://u:p@host/db', SESSION_TTL_SECONDS: '10' }), /SESSION_TTL_SECONDS/);
  assert.throws(() => loadConfig({ DATABASE_URL: 'postgresql://u:p@host/db', NODE_ENV: 'production' }), /HTTPS/);
});

test('health and preserved same-origin entry points are served', async (t) => {
  const app = await buildApp({ config: config(), authRepository: new TestRepository() });
  t.after(() => app.close());
  assert.deepEqual((await app.inject('/health')).json(), { status: 'ok' });
  assert.match((await app.inject('/')).body, /id="login-form"/);
  assert.match((await app.inject('/app.html')).body, /data-page="dashboard"/);
  assert.equal((await app.inject('/folio/index.html')).statusCode, 200);
  for (const path of ['/leitor.css', '/leitor.js', '/folio-bridge.js', '/folio-athena.css']) {
    assert.equal((await app.inject(path)).statusCode, 200, `${path} remains served`);
  }
});

test('invalid login is generic and never returns password/session hashes', async (t) => {
  const repository = new TestRepository();
  const passwordHash = await argon2.hash('correct-horse-battery');
  await repository.createUser('known@example.test', passwordHash);
  const app = await buildApp({ config: config(), authRepository: repository });
  t.after(() => app.close());
  const responses = await Promise.all([
    app.inject({ method: 'POST', url: '/api/auth/login', headers: reqHeaders, payload: account('absent@example.test', 'incorrect-password') }),
    app.inject({ method: 'POST', url: '/api/auth/login', headers: reqHeaders, payload: account('known@example.test', 'incorrect-password') }),
  ]);
  assert.equal(responses[0].statusCode, 401);
  assert.equal(responses[0].body, responses[1].body);
  assert.doesNotMatch(responses[0].body, /password_hash|passwordHash|session/i);
});

test('registration is off by default and mutating cookie auth enforces Origin', async (t) => {
  const app = await buildApp({ config: config(), authRepository: new TestRepository() });
  t.after(() => app.close());
  const disabled = await app.inject({
    method: 'POST', url: '/api/auth/register', headers: reqHeaders, payload: account(),
  });
  assert.equal(disabled.statusCode, 403);
  const crossOrigin = await app.inject({
    method: 'POST',
    url: '/api/auth/login',
    headers: { ...reqHeaders, origin: 'https://attacker.invalid' },
    payload: account(),
  });
  assert.equal(crossOrigin.statusCode, 403);
});

test('registration uses Argon2id; session is hashed, HttpOnly, SameSite=Lax and expires/revokes', async (t) => {
  const repository = new TestRepository();
  let now = new Date('2027-01-01T00:00:00Z');
  const app = await buildApp({
    config: config({ registrationEnabled: true }),
    authRepository: repository,
    now: () => new Date(now),
  });
  t.after(() => app.close());
  const response = await app.inject({
    method: 'POST', url: '/api/auth/register', headers: reqHeaders, payload: account(),
  });
  assert.equal(response.statusCode, 201);
  const cookie = response.cookies.find(({ name }) => name === 'athena_session');
  assert.ok(cookie);
  assert.equal(cookie.httpOnly, true);
  assert.equal(cookie.sameSite, 'Lax');
  assert.equal(cookie.secure, undefined);
  const tokenHash = [...repository.sessions.keys()][0];
  const rawToken = cookie.value;
  assert.equal(tokenHash.length, 64);
  assert.notEqual(tokenHash, rawToken);
  assert.equal(await argon2.verify(repository.users.get('person@example.test').passwordHash, account().password), true);
  assert.doesNotMatch(response.body, /password|tokenHash|sessionHash/i);
  const me = await app.inject({
    url: '/api/auth/me',
    headers: { cookie: `athena_session=${rawToken}` },
  });
  assert.equal(me.statusCode, 200);
  now = new Date(now.getTime() + 25 * 60 * 60 * 1000);
  assert.equal((await app.inject({ url: '/api/auth/me', headers: { cookie: `athena_session=${rawToken}` } })).statusCode, 401);
  now = new Date('2027-01-01T00:00:00Z');
  const logout = await app.inject({
    method: 'POST',
    url: '/api/auth/logout',
    headers: { origin, cookie: `athena_session=${rawToken}` },
  });
  assert.equal(logout.statusCode, 200);
  assert.equal((await app.inject({ url: '/api/auth/me', headers: { cookie: `athena_session=${rawToken}` } })).statusCode, 401);
});

test('registration validation rejects short password and unknown fields', async (t) => {
  const app = await buildApp({
    config: config({ registrationEnabled: true }),
    authRepository: new TestRepository(),
  });
  t.after(() => app.close());
  const response = await app.inject({
    method: 'POST',
    url: '/api/auth/register',
    headers: reqHeaders,
    payload: { ...account('bad@example.test', 'short'), extra: true },
  });
  assert.equal(response.statusCode, 400);
  assert.doesNotMatch(response.body, /schema|stack|password/);
});

test('production session cookie is Secure', async (t) => {
  const repository = new TestRepository();
  const app = await buildApp({
    config: config({ nodeEnv: 'production', registrationEnabled: true }),
    authRepository: repository,
  });
  t.after(() => app.close());
  const response = await app.inject({
    method: 'POST', url: '/api/auth/register', headers: reqHeaders, payload: account('secure@example.test'),
  });
  assert.equal(response.statusCode, 201);
  assert.equal(response.cookies.find(({ name }) => name === 'athena_session').secure, true);
});
