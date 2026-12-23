import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'
import type { User } from '../../domain/user'
import { signIn as signInRequest } from './auth.service'

const SESSION_KEY = 'athena.session'

type AuthContextValue = {
  user: User | null
  signIn: (email: string, password: string, remember: boolean) => Promise<User>
  signOut: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

function readStoredUser(): User | null {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY) ?? localStorage.getItem(SESSION_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as User
    return parsed && typeof parsed.email === 'string' ? parsed : null
  } catch {
    return null
  }
}

function clearStoredUser() {
  sessionStorage.removeItem(SESSION_KEY)
  localStorage.removeItem(SESSION_KEY)
}

/** Sessão temporária no navegador até existir backend; "remember" escolhe onde persiste. */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(readStoredUser)

  const signIn = useCallback(async (email: string, password: string, remember: boolean) => {
    const nextUser = await signInRequest(email, password)
    clearStoredUser()
    const storage = remember ? localStorage : sessionStorage
    storage.setItem(SESSION_KEY, JSON.stringify(nextUser))
    setUser(nextUser)
    return nextUser
  }, [])

  const signOut = useCallback(() => {
    clearStoredUser()
    setUser(null)
  }, [])

  const value = useMemo(() => ({ user, signIn, signOut }), [user, signIn, signOut])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider')
  }
  return context
}
