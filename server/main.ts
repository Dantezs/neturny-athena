import { PrismaClient } from '@prisma/client';
import { loadConfig } from './env';
import { buildPrismaApp } from './composition';

async function main(): Promise<void> {
  const config = loadConfig();
  const prisma = new PrismaClient({ datasources: { db: { url: config.databaseUrl } } });
  const app = await buildPrismaApp(prisma, config);
  let closing = false;
  const shutdown = async (signal: string) => {
    if (closing) return;
    closing = true;
    app.log.info({ signal }, 'Shutting down server');
    await app.close();
    await prisma.$disconnect();
  };
  process.once('SIGINT', () => void shutdown('SIGINT'));
  process.once('SIGTERM', () => void shutdown('SIGTERM'));

  try {
    await app.listen({ host: config.host, port: config.port });
  } catch (error) {
    await app.close();
    await prisma.$disconnect();
    throw error;
  }
}

main().catch((error: unknown) => {
  console.error('Athena server failed to start:', error instanceof Error ? error.message : 'unknown error');
  process.exitCode = 1;
});
