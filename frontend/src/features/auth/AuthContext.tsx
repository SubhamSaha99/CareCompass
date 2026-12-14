import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'

import {
  AUTH_STORAGE_KEY,
  setUnauthorizedListener,
} from '@/services/apiClient'
import type { AuthUser, LoginResponseDTO } from '@/types/auth'

interface AuthSession {
  access_token: string
  user: AuthUser
}

interface AuthContextValue {
  user: AuthUser | null
  token: string | null
  isAuthenticated: boolean
  setSession: (payload: LoginResponseDTO) => void
  signOut: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

function readStoredSession(): AuthSession | null {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as Partial<AuthSession>
    if (!parsed.access_token || !parsed.user) return null
    return {
      access_token: parsed.access_token,
      user: parsed.user,
    }
  } catch {
    return null
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSessionState] = useState<AuthSession | null>(() =>
    readStoredSession(),
  )

  const setSession = useCallback((payload: LoginResponseDTO) => {
    const nextSession: AuthSession = {
      access_token: payload.access_token,
      user: payload.user,
    }
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(nextSession))
    setSessionState(nextSession)
  }, [])

  const signOut = useCallback(() => {
    localStorage.removeItem(AUTH_STORAGE_KEY)
    setSessionState(null)
  }, [])

  useEffect(() => {
    setUnauthorizedListener(() => {
      localStorage.removeItem(AUTH_STORAGE_KEY)
      setSessionState(null)
    })
    return () => setUnauthorizedListener(null)
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({
      user: session?.user ?? null,
      token: session?.access_token ?? null,
      isAuthenticated: Boolean(session?.access_token),
      setSession,
      signOut,
    }),
    [session, setSession, signOut],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider')
  }
  return ctx
}
