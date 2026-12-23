const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/** Validação local do formulário de acesso; devolve a primeira mensagem de erro ou null. */
export function getLoginError(email: string, password: string): string | null {
  if (!email.trim() || !EMAIL_PATTERN.test(email.trim())) {
    return 'Enter a valid email address.'
  }
  if (!password) {
    return 'Enter your password.'
  }
  return null
}
