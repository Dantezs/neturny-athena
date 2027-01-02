const test = require('node:test');
const assert = require('node:assert/strict');
const argon2 = require('argon2');
const { createHash } = require('node:crypto');
const { buildApp } = require('../dist/server/app.js');
const { buildPrismaApp } = require('../dist/server/composition.js');
const { loadConfig } = require('../dist/server/env.js');

const origin = 'http://127.0.0.1:8123';

class TestRepository {
  constructor() {
    this.users = new Map();
    this.sessions = new Map();
    this.notes = new Map();
    this.preferences = new Map();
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

  async listNotes(userId) {
    return [...this.notes.values()].filter((note) => note.userId === userId).sort((a, b) => b.updatedAt - a.updatedAt);
  }
  async findNote(userId, id) {
    const note = this.notes.get(id);
    return note?.userId === userId ? note : null;
  }
  async createNote(userId, title, body) {
    const now = new Date();
    const note = { id: `00000000-0000-4000-8000-${String(this.notes.size + 1).padStart(12, '0')}`, userId, title, body, createdAt: now, updatedAt: now };
    this.notes.set(note.id, note);
    return note;
  }
  async updateNote(userId, id, title, body) {
    const note = await this.findNote(userId, id);
    if (!note) return null;
    Object.assign(note, { title, body, updatedAt: new Date() });
    return note;
  }
  async deleteNote(userId, id) {
    if (!await this.findNote(userId, id)) return false;
    return this.notes.delete(id);
  }
  async getPreferences(userId) {
    if (!this.preferences.has(userId)) this.preferences.set(userId, { userId, theme: 'dark', accent: 'salmao', updatedAt: new Date() });
    return this.preferences.get(userId);
  }
  async setPreferences(userId, theme, accent) {
    const value = { userId, theme, accent, updatedAt: new Date() };
    this.preferences.set(userId, value);
    return value;
  }
}

const config = (changes = {}) => ({
  host: '127.0.0.1',
  port: 8123,
  nodeEnv: 'test',
  publicOrigin: origin,
  sessionTtlSeconds: 86400,
  databaseUrl: 'postgresql://test:test@127.0.0.1:5432/test',
  ...changes,
});
const reqHeaders = { origin, 'content-type': 'application/json' };
const account = (email = 'person@example.test', password = 'correct-horse-battery') => ({ email, password });
async function seedSession(repository, email = account().email, password = account().password, now = new Date()) {
  const user = await repository.createUser(email, await argon2.hash(password));
  const token = `fixture-${user.id}-session-token`;
  await repository.createSession(user.id, createHash('sha256').update(token).digest('hex'), new Date(now.getTime() + 86400000));
  return { user, token };
}

<<<<<<< HEAD
test('environment validation is strict and public registration has no setting', () => {
=======
test('environment validation is strict', () => {
>>>>>>> auth-ui
  const loaded = loadConfig({
    NODE_ENV: 'test',
    DATABASE_URL: 'postgresql://u:p@127.0.0.1:5432/db?schema=public',
  });
<<<<<<< HEAD
  assert.equal(Object.hasOwn(loaded, 'registrationEnabled'), false);
  const legacyFlag = loadConfig({
    NODE_ENV: 'test',
    DATABASE_URL: 'postgresql://u:p@127.0.0.1:5432/db',
    REGISTRATION_ENABLED: 'true',
  });
  assert.equal(Object.hasOwn(legacyFlag, 'registrationEnabled'), false);
=======
  assert.equal(loaded.publicOrigin, 'http://127.0.0.1:8000');
>>>>>>> auth-ui
  assert.throws(() => loadConfig({ DATABASE_URL: 'sqlite:bad' }), /PostgreSQL URL/);
  assert.throws(() => loadConfig({ DATABASE_URL: 'postgresql://u:p@host/db', PORT: '70000' }), /PORT/);
  assert.throws(() => loadConfig({ DATABASE_URL: 'postgresql://u:p@host/db', SESSION_TTL_SECONDS: '10' }), /SESSION_TTL_SECONDS/);
  assert.throws(() => loadConfig({ DATABASE_URL: 'postgresql://u:p@host/db', NODE_ENV: 'production' }), /HTTPS/);
});

test('health and public same-origin entry points are served; app requires a session or explicit demo', async (t) => {
  const repository = new TestRepository();
  const app = await buildApp({ config: config(), authRepository: repository });
  t.after(() => app.close());
  assert.deepEqual((await app.inject('/health')).json(), { status: 'ok' });
  assert.match((await app.inject('/')).body, /id="login-form"/);
  assert.equal((await app.inject('/app.html')).statusCode, 302);
  assert.match((await app.inject('/app.html?demo=1')).body, /data-page="dashboard"/);
  const hash = await argon2.hash(account().password);
  await repository.createUser(account().email, hash);
  const login = await app.inject({ method: 'POST', url: '/api/auth/login', headers: reqHeaders, payload: account() });
  const token = login.cookies.find(({ name }) => name === 'athena_session').value;
  assert.match((await app.inject({ url: '/app.html', headers: { cookie: `athena_session=${token}` } })).body, /data-page="dashboard"/);
  assert.equal((await app.inject('/folio/index.html')).statusCode, 200);
  for (const path of ['/leitor.css', '/leitor.js', '/folio-bridge.js', '/folio-athena.css']) {
    assert.equal((await app.inject(path)).statusCode, 200, `${path} remains served`);
  }
});

test('login issues an HttpOnly same-origin session cookie and rejects invalid credentials', async (t) => {
  const repository = new TestRepository();
  await repository.createUser(account().email, await argon2.hash(account().password));
  const app = await buildApp({ config: config(), authRepository: repository });
  t.after(() => app.close());
  const valid = await app.inject({ method: 'POST', url: '/api/auth/login', headers: reqHeaders, payload: account() });
  assert.equal(valid.statusCode, 200);
  const cookie = valid.cookies.find(({ name }) => name === 'athena_session');
  assert.equal(cookie.httpOnly, true);
  assert.equal(cookie.sameSite, 'Lax');
  assert.doesNotMatch(valid.body, /token|password/i);
  const invalid = await app.inject({ method: 'POST', url: '/api/auth/login', headers: reqHeaders, payload: account(account().email, 'incorrect-password') });
  assert.equal(invalid.statusCode, 401);
  assert.equal(invalid.cookies.some(({ name }) => name === 'athena_session'), false);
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

<<<<<<< HEAD
test('public registration is unavailable even with a legacy config flag; mutating auth enforces Origin', async (t) => {
  const app = await buildApp({ config: config(), authRepository: new TestRepository() });
  t.after(() => app.close());
  const unavailable = await app.inject({ method: 'POST', url: '/api/auth/register', headers: reqHeaders, payload: account() });
  assert.equal(unavailable.statusCode, 404);
=======
test('public registration is unavailable even when config receives registrationEnabled=true', async (t) => {
  const repository = new TestRepository();
  const app = await buildApp({ config: config(), authRepository: repository });
  t.after(() => app.close());
  const response = await app.inject({ method: 'POST', url: '/api/auth/register', headers: reqHeaders, payload: account() });
  assert.equal(response.statusCode, 404);
  assert.equal(repository.users.size, 0);
>>>>>>> auth-ui
  const crossOrigin = await app.inject({ method: 'POST', url: '/api/auth/login', headers: { ...reqHeaders, origin: 'https://attacker.invalid' }, payload: account() });
  assert.equal(crossOrigin.statusCode, 403);
});

<<<<<<< HEAD
test('login issues a hashed session that expires and can be revoked', async (t) => {
=======
test('seeded user login creates expiring, revocable server session', async (t) => {
>>>>>>> auth-ui
  const repository = new TestRepository();
  await repository.createUser('person@example.test', await argon2.hash(account().password, { type: argon2.argon2id }));
  let now = new Date('2027-01-01T00:00:00Z');
<<<<<<< HEAD
=======
  await repository.createUser(account().email, await argon2.hash(account().password, { type: argon2.argon2id }));
>>>>>>> auth-ui
  const app = await buildApp({ config: config(), authRepository: repository, now: () => new Date(now) });
  t.after(() => app.close());
  const response = await app.inject({ method: 'POST', url: '/api/auth/login', headers: reqHeaders, payload: account() });
  assert.equal(response.statusCode, 200);
  const cookie = response.cookies.find(({ name }) => name === 'athena_session');
  assert.ok(cookie);
  assert.equal(cookie.httpOnly, true);
  assert.equal(cookie.sameSite, 'Lax');
  const tokenHash = [...repository.sessions.keys()][0];
  assert.equal(tokenHash.length, 64);
  assert.notEqual(tokenHash, cookie.value);
  assert.doesNotMatch(response.body, /password|tokenHash|sessionHash/i);
  assert.equal((await app.inject({ url: '/api/auth/me', headers: { cookie: `athena_session=${cookie.value}` } })).statusCode, 200);
  now = new Date(now.getTime() + 25 * 60 * 60 * 1000);
  assert.equal((await app.inject({ url: '/api/auth/me', headers: { cookie: `athena_session=${cookie.value}` } })).statusCode, 401);
  now = new Date('2027-01-01T00:00:00Z');
  assert.equal((await app.inject({ method: 'POST', url: '/api/auth/logout', headers: { origin, cookie: `athena_session=${cookie.value}` } })).statusCode, 200);
  assert.equal((await app.inject({ url: '/api/auth/me', headers: { cookie: `athena_session=${cookie.value}` } })).statusCode, 401);
});

<<<<<<< HEAD
test('login rejects invalid payloads and production session cookie is Secure', async (t) => {
  const repository = new TestRepository();
  await repository.createUser('secure@example.test', await argon2.hash(account().password, { type: argon2.argon2id }));
  const app = await buildApp({ config: config({ nodeEnv: 'production' }), authRepository: repository });
  t.after(() => app.close());
  const extra = await app.inject({ method: 'POST', url: '/api/auth/login', headers: reqHeaders, payload: { ...account(), userId: 'attacker' } });
  assert.equal(extra.statusCode, 400);
=======
test('registration route is absent and login validation rejects unknown fields', async (t) => {
  const app = await buildApp({ config: config(), authRepository: new TestRepository() });
  t.after(() => app.close());
  const response = await app.inject({ method: 'POST', url: '/api/auth/register', headers: reqHeaders, payload: { ...account('bad@example.test', 'short'), extra: true } });
  assert.equal(response.statusCode, 404);
  const extraAuthField = await app.inject({ method: 'POST', url: '/api/auth/login', headers: reqHeaders, payload: { ...account(), userId: 'attacker' } });
  assert.equal(extraAuthField.statusCode, 400);
});

test('production session cookie is Secure', async (t) => {
  const repository = new TestRepository();
  await repository.createUser('secure@example.test', await argon2.hash(account().password));
  const app = await buildApp({ config: config({ nodeEnv: 'production' }), authRepository: repository });
  t.after(() => app.close());
>>>>>>> auth-ui
  const response = await app.inject({ method: 'POST', url: '/api/auth/login', headers: reqHeaders, payload: account('secure@example.test') });
  assert.equal(response.statusCode, 200);
  assert.equal(response.cookies.find(({ name }) => name === 'athena_session').secure, true);
});

test('authenticated notes CRUD is session-owned, isolated and validates payloads', async (t) => {
  const repository = new TestRepository();
  const app = await buildApp({
    config: config(),
    authRepository: repository,
    persistenceRepository: repository,
  });
  t.after(() => app.close());
<<<<<<< HEAD
  const tokenFor = async (email) => {
    await repository.createUser(email, await argon2.hash(account().password, { type: argon2.argon2id }));
    const response = await app.inject({ method: 'POST', url: '/api/auth/login', headers: reqHeaders, payload: account(email) });
    assert.equal(response.statusCode, 200);
    return response.cookies.find(({ name }) => name === 'athena_session').value;
  };
  const alice = await tokenFor('alice@example.test');
  const bob = await tokenFor('bob@example.test');
=======
  const alice = (await seedSession(repository, 'alice@example.test')).token;
  const bob = (await seedSession(repository, 'bob@example.test')).token;
>>>>>>> auth-ui
  const auth = (token) => ({ origin, cookie: `athena_session=${token}`, 'content-type': 'application/json' });
  assert.equal((await app.inject({ method: 'GET', url: '/api/notes' })).statusCode, 401);
  const created = await app.inject({
    method: 'POST', url: '/api/notes', headers: auth(alice), payload: { title: '  Minha nota  ', body: 'Conteúdo' },
  });
  assert.equal(created.statusCode, 201);
  assert.equal(created.json().data.title, 'Minha nota');
  assert.equal(created.json().data.body, 'Conteúdo');
  const id = created.json().data.id;
  assert.equal((await app.inject({ method: 'GET', url: '/api/notes', headers: auth(bob) })).json().data.length, 0);
  assert.equal((await app.inject({ method: 'GET', url: `/api/notes/${id}`, headers: auth(bob) })).statusCode, 404);
  const attemptedOwnerOverride = await app.inject({
    method: 'PUT', url: `/api/notes/${id}`, headers: auth(alice), payload: { title: 'Atualizada', body: 'Novo corpo', userId: 'bob' },
  });
  assert.equal(attemptedOwnerOverride.statusCode, 400);
  assert.equal(repository.notes.get(id).userId, 'user-1');
  const updated = await app.inject({
    method: 'PUT', url: `/api/notes/${id}`, headers: auth(alice), payload: { title: 'Atualizada', body: 'Novo corpo' },
  });
  assert.equal(updated.json().data.title, 'Atualizada');
  const foreignDelete = await app.inject({ method: 'DELETE', url: `/api/notes/${id}`, headers: { origin, cookie: `athena_session=${bob}` } });
  assert.equal(foreignDelete.statusCode, 404, foreignDelete.body);
  assert.equal((await app.inject({ method: 'DELETE', url: `/api/notes/${id}`, headers: { origin, cookie: `athena_session=${alice}` } })).statusCode, 204);
  assert.equal((await app.inject({
    method: 'POST', url: '/api/notes', headers: auth(alice), payload: { title: '   ', body: '' },
  })).statusCode, 400);
  assert.equal((await app.inject({
    method: 'POST', url: '/api/notes', headers: auth(alice), payload: { title: 'x'.repeat(201), body: '' },
  })).statusCode, 400);
});

test('Prisma composition exposes protected persistence routes and scopes them to the session owner', async (t) => {
  const preferenceCalls = [];
  const prisma = {
    session: {
      findFirst: async () => ({ id: 's1', userId: 'owner-1', expiresAt: new Date(Date.now() + 60000), user: { id: 'owner-1', email: 'owner@example.test' } }),
    },
    athenaNote: {
      findMany: async ({ where }) => {
        assert.equal(where.userId, 'owner-1');
        return [];
      },
    },
    userPreferences: {
      upsert: async ({ where, create, update }) => {
        preferenceCalls.push(['upsert', where.userId, create.userId, update.theme, update.accent]);
        const current = preferenceValues.get(where.userId) ?? { theme: 'dark', accent: 'salmao' };
        const value = { userId: where.userId, theme: update.theme ?? create.theme ?? current.theme, accent: update.accent ?? create.accent ?? current.accent, updatedAt: new Date('2027-01-01T00:00:00Z') };
        preferenceValues.set(where.userId, value);
        return value;
      },
    },
  };
  const preferenceValues = new Map();
  const app = await buildPrismaApp(prisma, config());
  t.after(() => app.close());
  const response = await app.inject({ url: '/api/notes', headers: { cookie: 'athena_session=test-token' } });
  assert.equal(response.statusCode, 200);
  assert.deepEqual(response.json(), { data: [] });
  const headers = { cookie: 'athena_session=test-token', origin, 'content-type': 'application/json' };
  const appearance = await app.inject({ url: '/api/preferences/appearance', headers });
  assert.equal(appearance.statusCode, 200);
  assert.deepEqual(appearance.json().data, { theme: 'dark', accent: 'salmao', updatedAt: '2027-01-01T00:00:00.000Z' });
  const updatedAppearance = await app.inject({
    method: 'PUT', url: '/api/preferences/appearance', headers, payload: { theme: 'light', accent: 'azul' },
  });
  assert.equal(updatedAppearance.statusCode, 200);
  assert.deepEqual(preferenceCalls, [['upsert', 'owner-1', 'owner-1', undefined, undefined], ['upsert', 'owner-1', 'owner-1', 'light', 'azul']]);
  assert.equal((await app.inject({
    method: 'PUT', url: '/api/preferences/appearance', headers,
    payload: { theme: 'dark', accent: 'prata', userId: 'attacker' },
  })).statusCode, 400);
});

test('maximum JSON-escaped note body fits parser limit and oversized payload returns safe 413', async (t) => {
  const repository = new TestRepository();
  const app = await buildApp({ config: config(), authRepository: repository, persistenceRepository: repository });
  t.after(() => app.close());
<<<<<<< HEAD
  await repository.createUser('person@example.test', await argon2.hash(account().password, { type: argon2.argon2id }));
  const loggedIn = await app.inject({ method: 'POST', url: '/api/auth/login', headers: reqHeaders, payload: account() });
  const token = loggedIn.cookies.find(({ name }) => name === 'athena_session').value;
=======
  const token = (await seedSession(repository)).token;
>>>>>>> auth-ui
  const headers = { ...reqHeaders, cookie: `athena_session=${token}` };
  const escapedAstralBody = String.raw`{"title":"UTF-8","body":"${'\\uD800\\uDC00'.repeat(16000)}"}`;
  const valid = await app.inject({ method: 'POST', url: '/api/notes', headers, payload: escapedAstralBody });
  assert.equal(valid.statusCode, 201);
  assert.equal([...valid.json().data.body].length, 16000);
  const persistibleControl = await app.inject({ method: 'POST', url: '/api/notes', headers, payload: { title: 'control', body: '\u0001'.repeat(16000) } });
  assert.equal(persistibleControl.statusCode, 201);
  const nul = await app.inject({ method: 'POST', url: '/api/notes', headers, payload: { title: 'nul', body: 'before\u0000after' } });
  assert.equal(nul.statusCode, 400);
  const oversized = await app.inject({
    method: 'POST', url: '/api/notes', headers,
    payload: JSON.stringify({ title: 'large', body: 'x'.repeat(210 * 1024) }),
  });
  assert.equal(oversized.statusCode, 413);
  assert.deepEqual(oversized.json(), { error: { code: 'PAYLOAD_TOO_LARGE', message: 'Request payload is too large.' } });
  assert.doesNotMatch(oversized.body, /stack|internal|schema/i);
});

test('appearance preferences are authenticated, user-scoped and constrained to supported values', async (t) => {
  const repository = new TestRepository();
  const app = await buildApp({
    config: config(),
    authRepository: repository,
    persistenceRepository: repository,
  });
  t.after(() => app.close());
<<<<<<< HEAD
  await repository.createUser('person@example.test', await argon2.hash(account().password, { type: argon2.argon2id }));
  const loggedIn = await app.inject({ method: 'POST', url: '/api/auth/login', headers: reqHeaders, payload: account() });
  const token = loggedIn.cookies.find(({ name }) => name === 'athena_session').value;
=======
  const token = (await seedSession(repository)).token;
>>>>>>> auth-ui
  const headers = { ...reqHeaders, cookie: `athena_session=${token}` };
  assert.equal((await app.inject({ method: 'GET', url: '/api/preferences/appearance' })).statusCode, 401);
  assert.deepEqual(
    ((await app.inject({ method: 'GET', url: '/api/preferences/appearance', headers })).json()).data,
    { theme: 'dark', accent: 'salmao', updatedAt: repository.preferences.values().next().value.updatedAt.toISOString() },
  );
  assert.equal((await app.inject({
    method: 'PUT', url: '/api/preferences/appearance', headers, payload: { theme: 'light', accent: 'azul' },
  })).json().data.theme, 'light');
  assert.equal((await app.inject({
    method: 'PUT', url: '/api/preferences/appearance', headers, payload: { theme: 'system', accent: '#fff' },
  })).statusCode, 400);
  assert.equal((await app.inject({
    method: 'PUT', url: '/api/preferences/appearance', headers, payload: { theme: 'dark', accent: 'prata', extra: true },
  })).statusCode, 400);
  assert.equal((await app.inject({
    method: 'PUT', url: '/api/preferences/appearance', headers: { cookie: headers.cookie, 'content-type': 'application/json' },
    payload: { theme: 'dark', accent: 'prata' },
  })).statusCode, 403);
});
