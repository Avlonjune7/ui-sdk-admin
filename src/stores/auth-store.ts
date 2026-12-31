import { create } from 'zustand'
import { getCookie, setCookie, removeCookie } from '@/lib/cookies'

const ACCESS_TOKEN = 'thisisjustarandomstring'
const AUTH_USER_COOKIE = 'ui_sdk_auth_user'

export interface AuthUser {
  accountNo: string
  email: string
  role: string[]
  exp: number
}

interface AuthState {
  auth: {
    user: AuthUser | null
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

function isValidAuthUser(value: unknown): value is AuthUser {
  if (!value || typeof value !== 'object') return false
  const candidate = value as Record<string, unknown>
  return (
    typeof candidate.accountNo === 'string' &&
    typeof candidate.email === 'string' &&
    Array.isArray(candidate.role) &&
    candidate.role.every((item) => typeof item === 'string') &&
    typeof candidate.exp === 'number'
  )
}

function readPersistedUser(): AuthUser | null {
  const cookieState = getCookie(AUTH_USER_COOKIE)
  if (!cookieState) return null
  try {
    const parsed: unknown = JSON.parse(cookieState)
    if (isValidAuthUser(parsed)) return parsed
  } catch {
    // Ignore malformed user cookie and clear below.
  }
  removeCookie(AUTH_USER_COOKIE)
  return null
}

export function createAuthStore() {
  return create<AuthState>()((set) => {
    const initToken = readPersistedToken()
    const initUser = readPersistedUser()
    return {
      auth: {
        user: initUser,
        setUser: (user) =>
          set((state) => {
            if (user) {
              setCookie(AUTH_USER_COOKIE, JSON.stringify(user))
            } else {
              removeCookie(AUTH_USER_COOKIE)
            }
            return { ...state, auth: { ...state.auth, user } }
          }),
        accessToken: initToken,
        setAccessToken: (accessToken) =>
          set((state) => {
            setCookie(ACCESS_TOKEN, JSON.stringify(accessToken))
            return { ...state, auth: { ...state.auth, accessToken } }
          }),
        resetAccessToken: () =>
          set((state) => {
            removeCookie(ACCESS_TOKEN)
            return { ...state, auth: { ...state.auth, accessToken: '' } }
          }),
        reset: () =>
          set((state) => {
            removeCookie(ACCESS_TOKEN)
            removeCookie(AUTH_USER_COOKIE)
            return {
              ...state,
              auth: { ...state.auth, user: null, accessToken: '' },
            }
          }),
      },
    }
  })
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

// A stale user cookie alone must not grant roles after the token is cleared.
export function useSessionUser(): AuthUser | null {
  return useAuthStore(({ auth }) => (auth.accessToken ? auth.user : null))
}

export function useHasRole(roles?: readonly string[]): boolean {
  return hasRole(useSessionUser(), roles)
}
