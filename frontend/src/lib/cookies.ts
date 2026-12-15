export interface CookieOptions {
  maxAgeSeconds?: number
  path?: string
  sameSite?: 'Lax' | 'Strict' | 'None'
  secure?: boolean
}

function resolveSecureFlag(explicitSecure?: boolean): boolean {
  if (explicitSecure !== undefined) return explicitSecure
  if (typeof window === 'undefined') return false
  return window.location.protocol === 'https:'
}

/** Reads a cookie value by name, returning null when absent or in SSR. */
export function getCookie(name: string): string | null {
  if (typeof document === 'undefined' || !document.cookie) {
    return null
  }

  const encodedPrefix = `${encodeURIComponent(name)}=`
  const entries = document.cookie.split(';')

  for (const entry of entries) {
    const trimmed = entry.trim()
    if (!trimmed.startsWith(encodedPrefix)) continue

    const rawValue = trimmed.slice(encodedPrefix.length)
    try {
      return decodeURIComponent(rawValue)
    } catch {
      return null
    }
  }

  return null
}

/** Sets a cookie with Lax SameSite, root path, and automatic HTTPS Secure flag by default. */
export function setCookie(
  name: string,
  value: string,
  options: CookieOptions = {},
): void {
  if (typeof document === 'undefined') return

  const {
    maxAgeSeconds,
    path = '/',
    sameSite = 'Lax',
    secure,
  } = options

  const parts = [
    `${encodeURIComponent(name)}=${encodeURIComponent(value)}`,
    `Path=${path}`,
    `SameSite=${sameSite}`,
  ]

  if (maxAgeSeconds !== undefined && Number.isFinite(maxAgeSeconds)) {
    const clampedAge = Math.max(0, Math.floor(maxAgeSeconds))
    parts.push(`Max-Age=${clampedAge}`)
    parts.push(`Expires=${new Date(Date.now() + clampedAge * 1000).toUTCString()}`)
  }

  if (resolveSecureFlag(secure)) {
    parts.push('Secure')
  }

  document.cookie = parts.join('; ')
}

/** Deletes a cookie by expiring it immediately. */
export function removeCookie(name: string, path = '/'): void {
  if (typeof document === 'undefined') return

  const parts = [
    `${encodeURIComponent(name)}=`,
    `Path=${path}`,
    'SameSite=Lax',
    'Max-Age=0',
    'Expires=Thu, 01 Jan 1970 00:00:00 GMT',
  ]

  if (resolveSecureFlag()) {
    parts.push('Secure')
  }

  document.cookie = parts.join('; ')
}

/** Extracts remaining seconds until a JWT's `exp` claim, or undefined if unavailable. */
export function getJwtRemainingSeconds(token: string): number | undefined {
  try {
    const [, payloadSegment] = token.split('.')
    if (!payloadSegment) return undefined

    const base64 = payloadSegment.replace(/-/g, '+').replace(/_/g, '/')
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=')
    const payload = JSON.parse(atob(padded)) as { exp?: unknown }

    if (typeof payload.exp !== 'number' || !Number.isFinite(payload.exp)) {
      return undefined
    }

    return Math.max(0, Math.floor(payload.exp - Date.now() / 1000))
  } catch {
    return undefined
  }
}
