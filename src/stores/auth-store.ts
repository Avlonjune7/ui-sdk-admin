import { create } from 'zustand'
import { getCookie, setCookie, removeCookie } from '@/lib/cookies'

const ACCESS_TOKEN = 'thisisjustarandomstring'
const AUTH_USER_COOKIE = 'ui_sdk_auth_user'

export interface AuthUser {
  accountNo: string
  email: string
  role: string[]
  /** Epoch expiration timestamp in milliseconds. */
  exp: number
}

interface AuthState {
  auth: {
    user: AuthUser | null
    invalidated: boolean
    signal: AbortSignal
    setSession: (user: AuthUser | null, accessToken: string) => void
    invalidate: () => void
    setUser: (user: AuthUser | null) => void
    accessToken: string
    setAccessToken: (accessToken: string) => void
    resetAccessToken: () => void
    reset: () => void
  }
}

function readPersistedToken(): string {
  const cookieState = getCookie(ACCESS_TOKEN)
  if (!cookieState) return ''
  try {
    const parsed: unknown = JSON.parse(cookieState)
    if (typeof parsed === 'string') return parsed
  } catch {
    // Corrupted or non-JSON cookie value; drop it instead of crashing boot.
  }
  removeCookie(ACCESS_TOKEN)
  return ''
}

function isExpired(exp: number, now = Date.now()): boolean {
  return !Number.isFinite(exp) || exp <= now
}

function isValidAuthUser(value: unknown): value is AuthUser {
  if (!value || typeof value !== 'object') return false
  const candidate = value as Record<string, unknown>
  return (
    typeof candidate.accountNo === 'string' &&
    typeof candidate.email === 'string' &&
    Array.isArray(candidate.role) &&
    candidate.role.every((item) => typeof item === 'string') &&
    typeof candidate.exp === 'number' &&
    Number.isFinite(candidate.exp)
  )
}

function readPersistedUser(): { user: AuthUser | null; expired: boolean } {
  const cookieState = getCookie(AUTH_USER_COOKIE)
  if (!cookieState) return { user: null, expired: false }
  try {
    const parsed: unknown = JSON.parse(cookieState)
    if (isValidAuthUser(parsed)) {
      if (!isExpired(parsed.exp)) return { user: parsed, expired: false }
      removeCookie(AUTH_USER_COOKIE)
      return { user: null, expired: true }
    }
  } catch {
    // Ignore malformed user cookie and clear below.
  }
  removeCookie(AUTH_USER_COOKIE)
  return { user: null, expired: false }
}

export function createAuthStore() {
  return create<AuthState>()((set, get) => {
    const { user, expired } = readPersistedUser()
    if (expired) removeCookie(ACCESS_TOKEN)
    let controller = new AbortController()

    function setSession(
      user: AuthUser | null,
      accessToken: string,
      invalidated = false
    ) {
      if (user) setCookie(AUTH_USER_COOKIE, JSON.stringify(user))
      else removeCookie(AUTH_USER_COOKIE)
      if (accessToken) setCookie(ACCESS_TOKEN, JSON.stringify(accessToken))
      else removeCookie(ACCESS_TOKEN)

      const previous = controller
      controller = new AbortController()
      set(({ auth }) => ({
        auth: {
          ...auth,
          user,
          accessToken,
          invalidated,
          signal: controller.signal,
        },
      }))
      previous.abort()
    }

    return {
      auth: {
        user,
        accessToken: readPersistedToken(),
        invalidated: expired,
        signal: controller.signal,
        setSession,
        setUser: (user) => setSession(user, get().auth.accessToken),
        setAccessToken: (token) => setSession(get().auth.user, token),
        resetAccessToken: () => setSession(get().auth.user, ''),
        invalidate: () => setSession(null, '', true),
        reset: () => setSession(null, ''),
      },
    }
  })
}

export function getSessionToken({ user, accessToken }: AuthState['auth']) {
  // Token-only sessions have no client-side expiry.
  return user && isExpired(user.exp) ? '' : accessToken
}

export const useAuthStore = createAuthStore()

export function hasRole(
  user: AuthUser | null | undefined,
  roles?: readonly string[]
): boolean {
  if (!roles || roles.length === 0) return true
  if (!user || !Array.isArray(user.role)) return false
  return roles.some((role) => user.role.includes(role))
}

// A stale or expired user cookie must not grant roles or show a signed-in identity.
export function useSessionUser(): AuthUser | null {
  return useAuthStore(({ auth }) => (getSessionToken(auth) ? auth.user : null))
}

export function useHasRole(roles?: readonly string[]): boolean {
  return hasRole(useSessionUser(), roles)
}
