import type { APIResponse } from '@/types/api'

const RAW_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api/v1'
const API_BASE_URL = RAW_BASE_URL.replace(/\/+$/, '')

export const AUTH_STORAGE_KEY = 'carecompass_auth_v1'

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

export function setUnauthorizedListener(listener: UnauthorizedListener | null) {
  unauthorizedListener = listener
}

export function getStoredAccessToken(): string | null {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as { access_token?: string }
    return parsed.access_token || null
  } catch {
    return null
  }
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

  let response: Response
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...rest,
      headers: requestHeaders,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    })
  } catch {
    throw new ApiError(
      'Unable to reach CareCompass API. Please verify the backend server is running.',
      0,
      'NETWORK_ERROR',
    )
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
