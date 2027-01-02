import type { PrismaClient } from '@prisma/client';
import type { AuthRepository, SessionWithUser, UserRecord } from './auth-repository';

export class PrismaAuthRepository implements AuthRepository {
  constructor(private readonly prisma: PrismaClient) {}

  findUserByEmail(email: string): Promise<UserRecord | null> {
    return this.prisma.user.findUnique({
      where: { email },
      select: { id: true, email: true, passwordHash: true },
    });
  }

  createAccountWithSession(email: string, passwordHash: string, tokenHash: string, expiresAt: Date): Promise<UserRecord> {
    return this.prisma.$transaction(async (transaction) => {
      const user = await transaction.user.create({
        data: { email, passwordHash },
        select: { id: true, email: true, passwordHash: true },
      });
      await transaction.session.create({
        data: { userId: user.id, tokenHash, expiresAt },
        select: { id: true },
      });
      return user;
    });
  }

  createSession(userId: string, tokenHash: string, expiresAt: Date): Promise<void> {
    return this.prisma.session.create({
      data: { userId, tokenHash, expiresAt },
      select: { id: true },
    }).then(() => undefined);
  }

  findActiveSession(tokenHash: string, now: Date): Promise<SessionWithUser | null> {
    return this.prisma.session.findFirst({
      where: { tokenHash, revokedAt: null, expiresAt: { gt: now } },
      select: {
        id: true,
        userId: true,
        expiresAt: true,
        user: { select: { id: true, email: true } },
      },
    });
  }

  revokeSession(tokenHash: string, now: Date): Promise<void> {
    return this.prisma.session.updateMany({
      where: { tokenHash, revokedAt: null },
      data: { revokedAt: now },
    }).then(() => undefined);
  }
}
