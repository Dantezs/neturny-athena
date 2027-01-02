const test = require('node:test');
const assert = require('node:assert/strict');
const argon2 = require('argon2');
const { buildApp } = require('../dist/server/app.js');
const { createAdminUser, normalizeEmail } = require('../dist/server/admin-user.js');

test('admin provisioning normalizes email and stores an Argon2id hash without returning it', async () => {
  const created = [];
  const result = await createAdminUser({ create: async (args) => created.push(args.data) }, ' Person@Example.Test ', 'correct-horse-battery');
  assert.equal(normalizeEmail(' Person@Example.Test '), 'person@example.test');
  assert.equal(result, undefined);
  assert.equal(created[0].email, 'person@example.test');
  assert.notEqual(created[0].passwordHash, 'correct-horse-battery');
  assert.equal((await argon2.verify(created[0].passwordHash, 'correct-horse-battery')), true);
  assert.match(created[0].passwordHash, /^\$argon2id\$/);
});

test('duplicate email fails without returning hash or overwriting', async () => {
  const error = Object.assign(new Error('duplicate'), { code: 'P2002' });
  await assert.rejects(createAdminUser({ create: async () => { throw error; } }, 'person@example.test', 'correct-horse-battery'),
    (caught) => caught.message.includes('Já existe') && !caught.message.includes('argon2'));
});

test('public registration remains unavailable regardless of extra config', async (t) => {
  const app = await buildApp({
    config: { host: '127.0.0.1', port: 8123, nodeEnv: 'test', publicOrigin: 'http://127.0.0.1:8123', databaseUrl: 'postgresql://x', sessionTtlSeconds: 86400, registrationEnabled: true },
    authRepository: { findUserByEmail: async () => null, createSession: async () => {}, findActiveSession: async () => null, revokeSession: async () => {} },
  });
  t.after(() => app.close());
  assert.equal((await app.inject({ method: 'POST', url: '/api/auth/register', payload: {} })).statusCode, 404);
});
