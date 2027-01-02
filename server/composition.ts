import type { PrismaClient } from '@prisma/client';
import type { ServerConfig } from './env';
import { buildApp } from './app';
import { PrismaAuthRepository } from './prisma-auth-repository';
import { PrismaPersistenceRepository } from './prisma-persistence-repository';

export function buildPrismaApp(prisma: PrismaClient, config: ServerConfig) {
  return buildApp({
    config,
    authRepository: new PrismaAuthRepository(prisma),
    persistenceRepository: new PrismaPersistenceRepository(prisma),
  });
}
