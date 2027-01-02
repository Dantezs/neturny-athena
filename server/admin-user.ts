import argon2 from 'argon2';

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export async function createAdminUser(
  users: { create(args: { data: { email: string; passwordHash: string } }): Promise<unknown> },
  emailInput: string,
  password: string,
): Promise<void> {
  const email = normalizeEmail(emailInput);
  if (email.length < 3 || email.length > 320 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error('Email inválido.');
  }
  if (password.length < 12 || password.length > 128) throw new Error('Senha fora dos limites aceitos pelo login.');
  const passwordHash = await argon2.hash(password, { type: argon2.argon2id });
  try {
    await users.create({ data: { email, passwordHash } });
  } catch (error) {
    if (typeof error === 'object' && error !== null && 'code' in error && error.code === 'P2002') {
      throw new Error('Já existe uma conta com esse email.');
    }
    throw error;
  }
}
