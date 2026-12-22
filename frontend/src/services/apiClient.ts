import {
  getCookie,
  getJwtRemainingSeconds,
  removeCookie,
  setCookie,
} from '@/lib/cookies'
import type { APIResponse } from '@/types/api'

const RAW_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api/v1'
const API_BASE_URL = RAW_BASE_URL.replace(/\/+$/, '')

export const AUTH_TOKEN_COOKIE = 'carecompass_access_token'
export const AUTH_USER_COOKIE = 'carecompass_auth_user'
export const AUTH_ROLE_COOKIE = 'carecompass_auth_role'

export class ApiError extends Error {
  status: number
  code?: string

  constructor(message: string, status: number, code?: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
  }
}

type UnauthorizedListener = () => void
let unauthorizedListener: UnauthorizedListener | null = null
type TokenRefreshHandler = () => Promise<string | null>
let tokenRefreshHandler: TokenRefreshHandler | null = null
let pendingRefresh: Promise<string | null> | null = null

export function setUnauthorizedListener(listener: UnauthorizedListener | null) {
  unauthorizedListener = listener
}

export function setTokenRefreshHandler(handler: TokenRefreshHandler | null) {
  tokenRefreshHandler = handler
}

/** Reads the auth access token from cookies. */
export function getStoredAccessToken(): string | null {
  const token = getCookie(AUTH_TOKEN_COOKIE)
  return token || null
}

/** Reads and parses serialized user metadata from cookies. */
export function getStoredAuthUser<T>(): T | null {
  const raw = getCookie(AUTH_USER_COOKIE)
  if (!raw) return null
  try {
    return JSON.parse(raw) as T
  } catch {
    return null
  }
}

/** Reads the stored account role ('clinic' | 'tourist') from cookies. */
export function getStoredAuthRole(): 'clinic' | 'tourist' | null {
  const role = getCookie(AUTH_ROLE_COOKIE)
  if (role === 'clinic' || role === 'tourist') {
    return role
  }
  return null
}

/** Persists the access token, user metadata, and optional role in browser cookies. */
export function saveAuthCookies(
  accessToken: string,
  user: unknown,
  role?: 'clinic' | 'tourist',
): void {
  const maxAgeSeconds = getJwtRemainingSeconds(accessToken)
  setCookie(AUTH_TOKEN_COOKIE, accessToken, { maxAgeSeconds })
  setCookie(AUTH_USER_COOKIE, JSON.stringify(user), { maxAgeSeconds })
  if (role) {
    setCookie(AUTH_ROLE_COOKIE, role, { maxAgeSeconds })
  }
}

/** Clears auth token, user metadata, and role cookies. */
export function clearAuthCookies(): void {
  removeCookie(AUTH_TOKEN_COOKIE)
  removeCookie(AUTH_USER_COOKIE)
  removeCookie(AUTH_ROLE_COOKIE)
}

interface RequestOptions extends Omit<RequestInit, 'body'> {
  body?: unknown
  requiresAuth?: boolean
}

export async function apiRequest<T>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const { body, requiresAuth = false, headers, ...rest } = options

  const requestHeaders = new Headers(headers)
  if (body !== undefined && !requestHeaders.has('Content-Type')) {
    requestHeaders.set('Content-Type', 'application/json')
  }

  if (requiresAuth) {
    const token = getStoredAccessToken()
    if (token) {
      requestHeaders.set('Authorization', `Bearer ${token}`)
    }
  }

  const send = async (accessToken?: string) => {
    const attemptHeaders = new Headers(requestHeaders)
    if (requiresAuth && accessToken) {
      attemptHeaders.set('Authorization', `Bearer ${accessToken}`)
    }
    return fetch(`${API_BASE_URL}${path}`, {
      ...rest,
      headers: attemptHeaders,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    })
  }

  let response: Response
  try {
    response = await send()
  } catch {
    throw new ApiError(
      'Unable to reach CareCompass API. Please verify the backend server is running.',
      0,
      'NETWORK_ERROR',
    )
  }

  if (response.status === 401 && requiresAuth && tokenRefreshHandler) {
    try {
      if (!pendingRefresh) {
        pendingRefresh = tokenRefreshHandler().finally(() => {
          pendingRefresh = null
        })
      }
      const accessToken = await pendingRefresh
      if (accessToken) response = await send(accessToken)
    } catch {
      // The unauthorized handler below clears the local session.
    }
  }

  let payload: Partial<APIResponse<T>> & { message?: string } = {}
  const contentType = response.headers.get('content-type') || ''
  if (contentType.includes('application/json')) {
    try {
      payload = (await response.json()) as Partial<APIResponse<T>> & {
        message?: string
      }
    } catch {
      payload = {}
    }
  }

  if (response.status === 401 && requiresAuth && unauthorizedListener) {
    unauthorizedListener()
  }

  if (!response.ok || payload.success === false) {
    const message =
      payload.message ||
      `Request failed with status ${response.status}`
    throw new ApiError(message, response.status, payload.error?.code)
  }

  return payload.data as T
}
