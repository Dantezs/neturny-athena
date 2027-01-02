export interface ServerConfig {
  host: string;
  port: number;
  nodeEnv: 'development' | 'test' | 'production';
  publicOrigin: string;
  registrationEnabled: boolean;
  databaseUrl: string;
  sessionTtlSeconds: number;
}

export function loadConfig(env: NodeJS.ProcessEnv = process.env): ServerConfig {
  const nodeEnv = env.NODE_ENV ?? 'development';
  if (!['development', 'test', 'production'].includes(nodeEnv)) {
    throw new Error('NODE_ENV must be development, test, or production');
  }
  const port = Number(env.PORT ?? 8000);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('PORT must be an integer from 1 to 65535');
  }
  const publicOrigin = env.PUBLIC_ORIGIN ?? `http://127.0.0.1:${port}`;
  let parsedOrigin: URL;
  try {
    parsedOrigin = new URL(publicOrigin);
  } catch {
    throw new Error('PUBLIC_ORIGIN must be a valid origin URL');
  }
  if (parsedOrigin.origin !== publicOrigin || !['http:', 'https:'].includes(parsedOrigin.protocol)) {
    throw new Error('PUBLIC_ORIGIN must not contain a path or credentials');
  }
  if (nodeEnv === 'production' && parsedOrigin.protocol !== 'https:') {
    throw new Error('PUBLIC_ORIGIN must use HTTPS in production');
  }
  const databaseUrl = env.DATABASE_URL;
  if (!databaseUrl) throw new Error('DATABASE_URL is required');
  try {
    const url = new URL(databaseUrl);
    if (url.protocol !== 'postgresql:' && url.protocol !== 'postgres:') throw new Error();
  } catch {
    throw new Error('DATABASE_URL must be a valid PostgreSQL URL');
  }
  const sessionTtlSeconds = Number(env.SESSION_TTL_SECONDS ?? 86400);
  if (!Number.isInteger(sessionTtlSeconds) || sessionTtlSeconds < 300 || sessionTtlSeconds > 2592000) {
    throw new Error('SESSION_TTL_SECONDS must be an integer from 300 to 2592000');
  }
  return {
    host: env.HOST ?? '127.0.0.1',
    port,
    nodeEnv: nodeEnv as ServerConfig['nodeEnv'],
    publicOrigin,
    registrationEnabled: env.REGISTRATION_ENABLED === 'true',
    databaseUrl,
    sessionTtlSeconds,
  };
}
