import { isRedirect } from '@tanstack/react-router'
import { Route } from '@/routes/_authenticated/route'
import { clearCookies } from '@/test-utils/cookies'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useAuthStore } from './auth-store'

describe('/_authenticated route guard', () => {
  beforeEach(() => {
    clearCookies()
    useAuthStore.getState().auth.reset()
  })

  afterEach(() => {
    useAuthStore.getState().auth.reset()
  })

  const runBeforeLoad = (href = '/users?page=2') => {
    const beforeLoad = Route.options.beforeLoad as (ctx: {
      location: { href: string }
    }) => void
    return beforeLoad({ location: { href } })
  }

  it('allows unauthenticated access when VITE_AUTH_REQUIRED is not enabled', () => {
    vi.stubEnv('VITE_AUTH_REQUIRED', 'false')
    expect(() => runBeforeLoad()).not.toThrow()
  })

  it('redirects to /sign-in with return href when accessToken is missing even if stale user exists', () => {
    vi.stubEnv('VITE_AUTH_REQUIRED', 'true')
    useAuthStore.getState().auth.setUser({
      accountNo: 'ACC-STALE',
      email: 'stale@example.com',
      role: ['admin'],
      exp: Date.now() + 60_000,
    })

    let thrown: unknown
    try {
      runBeforeLoad('/users?page=2')
    } catch (error) {
      thrown = error
    }

    expect(isRedirect(thrown)).toBe(true)
    expect((thrown as { options: unknown }).options).toMatchObject({
      to: '/sign-in',
      search: { redirect: '/users?page=2' },
    })
  })

  it('rejects an expired session before an idle timer has fired', () => {
    vi.stubEnv('VITE_AUTH_REQUIRED', 'true')
    useAuthStore.getState().auth.setSession(
      {
        accountNo: 'A',
        email: 'a@example.org',
        role: ['admin'],
        exp: Date.now() - 1,
      },
      'expired'
    )
    expect(() => runBeforeLoad('/tasks')).toThrow()
  })

  it('allows navigation when accessToken is present and VITE_AUTH_REQUIRED=true', () => {
    vi.stubEnv('VITE_AUTH_REQUIRED', 'true')
    useAuthStore.getState().auth.setAccessToken('valid-jwt')

    expect(() => runBeforeLoad('/tasks')).not.toThrow()
  })
})
