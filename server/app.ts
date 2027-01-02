import { randomBytes, createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import Fastify, { type FastifyInstance, type FastifyReply } from 'fastify';
import cookie from '@fastify/cookie';
import rateLimit from '@fastify/rate-limit';
import fastifyStatic from '@fastify/static';
import argon2 from 'argon2';
import type { AuthRepository } from './auth-repository';
import type { ServerConfig } from './env';
import { UnimplementedDashboardSummaryProvider, type DashboardSummaryProvider } from './dashboard-summary';

const SESSION_COOKIE = 'athena_session';
const EMAIL_PATTERN = '^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$';
const invalidCredentials = { error: { code: 'INVALID_CREDENTIALS', message: 'Invalid email or password.' } };
const dummyHash = argon2.hash('athena-invalid-login-dummy-password');

export interface AppOptions {
  config: ServerConfig;
  authRepository: AuthRepository;
  webRoot?: string;
  now?: () => Date;
  dashboardSummaryProvider?: DashboardSummaryProvider;
}

function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export async function buildApp(options: AppOptions): Promise<FastifyInstance> {
  const { config, authRepository } = options;
  const dashboardSummaryProvider = options.dashboardSummaryProvider ?? new UnimplementedDashboardSummaryProvider();
  const now = options.now ?? (() => new Date());
  const app = Fastify({
    logger: false,
    bodyLimit: 8 * 1024,
    trustProxy: false,
  });
  await app.register(cookie);
  await app.register(rateLimit, { global: false });
  await app.register(fastifyStatic, {
    root: path.resolve(options.webRoot ?? process.cwd(), 'folio'),
    prefix: '/folio/',
    decorateReply: false,
    index: ['index.html'],
  });

  app.get('/health', async () => ({ status: 'ok' }));
  const webRoot = path.resolve(options.webRoot ?? process.cwd());
  app.get('/', async (_request, reply) => reply.type('text/html; charset=utf-8').send(await readFile(path.join(webRoot, 'index.html'))));
  app.get('/app.html', async (_request, reply) => reply.type('text/html; charset=utf-8').send(await readFile(path.join(webRoot, 'app.html'))));
  const publicAssets: Record<string, string> = {
    '/leitor.css': 'text/css; charset=utf-8',
    '/leitor.js': 'text/javascript; charset=utf-8',
    '/folio-bridge.js': 'text/javascript; charset=utf-8',
    '/folio-athena.css': 'text/css; charset=utf-8',
  };
  for (const [url, contentType] of Object.entries(publicAssets)) {
    app.get(url, async (_request, reply) => reply.type(contentType).send(await readFile(path.join(webRoot, url.slice(1)))));
  }

  const requireSameOrigin = (request: { headers: { origin?: string } }, reply: { code: (status: number) => { send: (body: unknown) => unknown } }) => {
    if (request.headers.origin !== config.publicOrigin) {
      reply.code(403).send({ error: { code: 'ORIGIN_DENIED', message: 'Request origin is not allowed.' } });
      return false;
    }
    return true;
  };
  const cookieOptions = {
    httpOnly: true,
    sameSite: 'lax' as const,
    secure: config.nodeEnv === 'production',
    path: '/',
  };
  const setSession = (reply: FastifyReply, token: string, expiresAt: Date) => {
    reply.setCookie(SESSION_COOKIE, token, {
      ...cookieOptions,
      expires: expiresAt,
      maxAge: Math.floor((expiresAt.getTime() - now().getTime()) / 1000),
    });
  };
  const issueSession = async (userId: string, reply: FastifyReply) => {
    const token = randomBytes(32).toString('base64url');
    const expiresAt = new Date(now().getTime() + config.sessionTtlSeconds * 1000);
    await authRepository.createSession(userId, hashToken(token), expiresAt);
    setSession(reply, token, expiresAt);
  };
  const sessionUser = async (token: string | undefined) => {
    if (!token || token.length > 128) return null;
    return authRepository.findActiveSession(hashToken(token), now());
  };

  const credentialsSchema = {
    type: 'object',
    additionalProperties: false,
    required: ['email', 'password'],
    properties: {
      email: { type: 'string', minLength: 3, maxLength: 320, pattern: EMAIL_PATTERN },
      password: { type: 'string', minLength: 12, maxLength: 128 },
    },
  } as const;

  app.post<{ Body: { email: string; password: string } }>('/api/auth/register', {
    schema: { body: credentialsSchema },
    config: { rateLimit: { max: 5, timeWindow: '1 minute' } },
  }, async (request, reply) => {
    if (!requireSameOrigin(request, reply)) return;
    if (!config.registrationEnabled) {
      return reply.code(403).send({ error: { code: 'REGISTRATION_DISABLED', message: 'Registration is disabled.' } });
    }
    const email = normalizeEmail(request.body.email);
    const passwordHash = await argon2.hash(request.body.password, { type: argon2.argon2id });
    const token = randomBytes(32).toString('base64url');
    const expiresAt = new Date(now().getTime() + config.sessionTtlSeconds * 1000);
    try {
      const user = await authRepository.createAccountWithSession(email, passwordHash, hashToken(token), expiresAt);
      setSession(reply, token, expiresAt);
      return reply.code(201).send({ data: { user: { id: user.id, email: user.email } } });
    } catch (error) {
      if (typeof error === 'object' && error !== null && 'code' in error && error.code === 'P2002') {
        return reply.code(409).send({ error: { code: 'REGISTRATION_UNAVAILABLE', message: 'Registration could not be completed.' } });
      }
      throw error;
    }
  });

  app.post<{ Body: { email: string; password: string } }>('/api/auth/login', {
    schema: { body: credentialsSchema },
    config: { rateLimit: { max: 5, timeWindow: '1 minute' } },
  }, async (request, reply) => {
    if (!requireSameOrigin(request, reply)) return;
    const user = await authRepository.findUserByEmail(normalizeEmail(request.body.email));
    // A valid dummy hash makes the unknown-user path perform the same expensive KDF.
    const matches = await argon2.verify(user?.passwordHash ?? await dummyHash, request.body.password).catch(() => false);
    if (!user || !matches) return reply.code(401).send(invalidCredentials);
    await issueSession(user.id, reply);
    return reply.send({ data: { user: { id: user.id, email: user.email } } });
  });

  app.get('/api/auth/me', async (request, reply) => {
    const session = await sessionUser(request.cookies[SESSION_COOKIE]);
    if (!session) return reply.code(401).send({ error: { code: 'UNAUTHENTICATED', message: 'Authentication required.' } });
    return { data: { user: { id: session.user.id, email: session.user.email } } };
  });

  app.get('/api/dashboard/summary', async (request, reply) => {
    const session = await sessionUser(request.cookies[SESSION_COOKIE]);
    if (!session) {
      return reply.code(401).send({ error: { code: 'UNAUTHENTICATED', message: 'Authentication required.' } });
    }
    // Identity is taken exclusively from the validated session, never request input.
    return { data: await dashboardSummaryProvider.getSummary(session.user.id) };
  });

  app.post('/api/auth/logout', async (request, reply) => {
    if (!requireSameOrigin(request, reply)) return;
    const token = request.cookies[SESSION_COOKIE];
    if (token && token.length <= 128) await authRepository.revokeSession(hashToken(token), now());
    reply.setCookie(SESSION_COOKIE, '', { ...cookieOptions, expires: new Date(0), maxAge: 0 });
    return reply.send({ data: { loggedOut: true } });
  });

  app.setNotFoundHandler((_request, reply) => reply.code(404).send({
    error: { code: 'NOT_FOUND', message: 'Resource not found.' },
  }));
  app.setErrorHandler((error, request, reply) => {
    if (typeof error === 'object' && error !== null && 'validation' in error && error.validation) {
      return reply.code(400).send({ error: { code: 'INVALID_REQUEST', message: 'Request validation failed.' } });
    }
    request.log.error({ err: error }, 'Unhandled request error');
    return reply.code(500).send({ error: { code: 'INTERNAL_ERROR', message: 'An internal error occurred.' } });
  });
  return app;
}
