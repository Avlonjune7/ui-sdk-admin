import { clearCookies } from '@/test-utils/cookies'
import { beforeEach, describe, expect, it } from 'vitest'
import { getCookie } from '@/lib/cookies'
import { createAuthStore } from './auth-store'

const futureExp = () => Date.now() + 60 * 60 * 1000

const createSampleUser = () => ({
  accountNo: 'ACC-1',
  email: 'user@example.com',
  role: ['user'],
  exp: futureExp(),
})

describe('useAuthStore', () => {
  beforeEach(() => {
    clearCookies()
  })

  it('starts with an empty access token when nothing is persisted', () => {
    const store = createAuthStore()

    expect(store.getState().auth.accessToken).toBe('')
    expect(store.getState().auth.user).toBeNull()
  })

  it('persists access token so a new store instance reads it back', () => {
    const store = createAuthStore()
    store.getState().auth.setAccessToken('session-token')

    const reloadedStore = createAuthStore()

    expect(reloadedStore.getState().auth.accessToken).toBe('session-token')
  })

  it('clears persisted access token when resetAccessToken is used', () => {
    const store = createAuthStore()
    store.getState().auth.setAccessToken('to-clear')
    store.getState().auth.resetAccessToken()

    const reloadedStore = createAuthStore()

    expect(reloadedStore.getState().auth.accessToken).toBe('')
  })

  it('updates the signed-in user via setUser', () => {
    const store = createAuthStore()
    const sampleUser = createSampleUser()

    store.getState().auth.setUser({ ...sampleUser })

    expect(store.getState().auth.user).toEqual(sampleUser)
  })

  it('reset clears user and access token and drops persistence', () => {
    const store = createAuthStore()
    const sampleUser = createSampleUser()
    store.getState().auth.setAccessToken('will-be-cleared')
    store.getState().auth.setUser({ ...sampleUser })

    store.getState().auth.reset()

    expect(store.getState().auth.user).toBeNull()
    expect(store.getState().auth.accessToken).toBe('')

    const reloadedStore = createAuthStore()

    expect(reloadedStore.getState().auth.user).toBeNull()
    expect(reloadedStore.getState().auth.accessToken).toBe('')
  })

  it('persists signed-in user across reloads so RBAC roles remain intact', () => {
    const store = createAuthStore()
    const sampleUser = createSampleUser()
    store.getState().auth.setAccessToken('jwt-admin')
    store.getState().auth.setUser({ ...sampleUser, role: ['admin', 'user'] })

    const reloadedStore = createAuthStore()

    expect(reloadedStore.getState().auth.accessToken).toBe('jwt-admin')
    expect(reloadedStore.getState().auth.user).toEqual({
      ...sampleUser,
      role: ['admin', 'user'],
    })
  })

  it('evicts expired persisted sessions on cold boot', () => {
    const store = createAuthStore()
    store.getState().auth.setAccessToken('expired-jwt')
    store.getState().auth.setUser({
      ...createSampleUser(),
      exp: Date.now() - 1_000,
    })

    const reloadedStore = createAuthStore()

    expect(reloadedStore.getState().auth.user).toBeNull()
    expect(reloadedStore.getState().auth.accessToken).toBe('')
    expect(reloadedStore.getState().auth.invalidated).toBe(true)
    expect(getCookie('ui_sdk_auth_user')).toBeUndefined()
    expect(getCookie('thisisjustarandomstring')).toBeUndefined()
  })

  it('recovers gracefully and evicts corrupted JSON auth cookies on cold boot', () => {
    document.cookie = 'thisisjustarandomstring={corrupted-json; path=/'
    document.cookie = 'ui_sdk_auth_user=not-valid-json; path=/'

    const store = createAuthStore()

    expect(store.getState().auth.accessToken).toBe('')
    expect(store.getState().auth.user).toBeNull()
    expect(getCookie('thisisjustarandomstring')).toBeUndefined()
    expect(getCookie('ui_sdk_auth_user')).toBeUndefined()
  })
})
