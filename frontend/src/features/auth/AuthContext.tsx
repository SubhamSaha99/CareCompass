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
  clearAuthCookies,
  getStoredAccessToken,
  getStoredAuthUser,
  saveAuthCookies,
  setUnauthorizedListener,
} from '@/services/apiClient'
import type { AuthUser, LoginResponseDTO } from '@/types/auth'

interface AuthSession {
  access_token: string
  user: AuthUser | null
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
  const accessToken = getStoredAccessToken()
  if (!accessToken) return null

  return {
    access_token: accessToken,
    user: getStoredAuthUser<AuthUser>(),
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
    saveAuthCookies(payload.access_token, payload.user)
    setSessionState(nextSession)
  }, [])

  const signOut = useCallback(() => {
    clearAuthCookies()
    setSessionState(null)
  }, [])

  useEffect(() => {
    setUnauthorizedListener(() => {
      clearAuthCookies()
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
