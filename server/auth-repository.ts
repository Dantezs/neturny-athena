export interface UserRecord {
  id: string;
  email: string;
  passwordHash: string;
}

export interface SessionRecord {
  id: string;
  userId: string;
  expiresAt: Date;
}

export interface SessionWithUser extends SessionRecord {
  user: Pick<UserRecord, 'id' | 'email'>;
}

export interface AuthRepository {
  findUserByEmail(email: string): Promise<UserRecord | null>;
  createAccountWithSession(email: string, passwordHash: string, tokenHash: string, expiresAt: Date): Promise<UserRecord>;
  createSession(userId: string, tokenHash: string, expiresAt: Date): Promise<void>;
  findActiveSession(tokenHash: string, now: Date): Promise<SessionWithUser | null>;
  revokeSession(tokenHash: string, now: Date): Promise<void>;
}
