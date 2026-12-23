import type { User } from '../../domain/user'

/** Credenciais de administrador apenas para testar o login local. */
export const ADMIN_CREDENTIALS = {
  email: 'admin@athena.dev',
  password: 'athena123',
} as const

const ADMIN_USER: User = {
  id: 'admin-1',
  name: 'Athena Admin',
  email: ADMIN_CREDENTIALS.email,
  role: 'admin',
}

export class InvalidCredentialsError extends Error {
  constructor() {
    super('Incorrect email or password.')
    this.name = 'InvalidCredentialsError'
  }
}

/**
 * Autenticação simulada até o backend existir.
 * Trocar apenas este módulo quando houver uma API real.
 */
export async function signIn(email: string, password: string): Promise<User> {
  await new Promise((resolve) => setTimeout(resolve, 700))

  const normalizedEmail = email.trim().toLowerCase()
  if (normalizedEmail !== ADMIN_CREDENTIALS.email || password !== ADMIN_CREDENTIALS.password) {
    throw new InvalidCredentialsError()
  }

  return ADMIN_USER
}
