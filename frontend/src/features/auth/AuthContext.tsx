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
  setTokenRefreshHandler,
  setUnauthorizedListener,
} from '@/services/apiClient'
import type { AuthUser, LoginResponseDTO } from '@/types/auth'
import { logoutClinic, refreshClinic } from '@/services/authApi'

interface AuthSession {
  access_token: string
  refresh_token?: string
  user: AuthUser | null
}

interface AuthContextValue {
  user: AuthUser | null
  token: string | null
  isAuthenticated: boolean
  setSession: (payload: LoginResponseDTO) => void
  signOut: () => Promise<void>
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
      refresh_token: payload.refresh_token,
      user: payload.user,
    }
    saveAuthCookies(payload.access_token, payload.user)
    setSessionState(nextSession)
  }, [])

  const signOut = useCallback(async () => {
    try {
      await logoutClinic()
    } catch {
      // Clear the local credentials even if the server cannot be reached.
    } finally {
      clearAuthCookies()
      setSessionState(null)
    }
  }, [])

  useEffect(() => {
    setTokenRefreshHandler(async () => {
      if (!session?.refresh_token) return null
      try {
        const tokens = await refreshClinic(session.refresh_token)
        const nextSession: AuthSession = {
          access_token: tokens.access_token,
          refresh_token: tokens.refresh_token,
          user: session.user,
        }
        saveAuthCookies(tokens.access_token, session.user)
        setSessionState(nextSession)
        return tokens.access_token
      } catch {
        return null
      }
    })
    setUnauthorizedListener(() => {
      clearAuthCookies()
      setSessionState(null)
    })
    return () => {
      setTokenRefreshHandler(null)
      setUnauthorizedListener(null)
    }
  }, [session])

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
