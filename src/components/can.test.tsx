import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { render } from 'vitest-browser-react'
import { hasRole, useAuthStore } from '@/stores/auth-store'
import { Can } from './can'

describe('RBAC helpers and Can boundary', () => {
  beforeEach(() => {
    useAuthStore.getState().auth.reset()
  })

  afterEach(() => {
    useAuthStore.getState().auth.reset()
  })

  it('allows unrestricted items when roles are omitted or empty', () => {
    expect(hasRole(null)).toBe(true)
    expect(hasRole(null, [])).toBe(true)
  })

  it('renders children only when the signed-in user matches at least one required role', async () => {
    const screen = await render(
      <Can roles={['admin', 'superadmin']} fallback={<span>Read only</span>}>
        <button type='button'>Delete user</button>
      </Can>
    )

    await expect.element(screen.getByText('Read only')).toBeVisible()

    useAuthStore.getState().auth.setUser({
      accountNo: 'ACC-9',
      email: 'admin@example.com',
      role: ['admin'],
      exp: Date.now() + 60_000,
    })

    await expect.element(screen.getByText('Read only')).toBeVisible()

    useAuthStore.getState().auth.setAccessToken('session')

    await expect
      .element(screen.getByRole('button', { name: 'Delete user' }))
      .toBeVisible()

    useAuthStore.getState().auth.setUser({
      accountNo: 'ACC-9',
      email: 'admin@example.com',
      role: ['admin'],
      exp: Date.now() - 1_000,
    })
    await expect.element(screen.getByText('Read only')).toBeVisible()

    useAuthStore.getState().auth.setUser({
      accountNo: 'ACC-9',
      email: 'admin@example.com',
      role: ['admin'],
      exp: Date.now() + 60_000,
    })
    useAuthStore.getState().auth.resetAccessToken()
    await expect.element(screen.getByText('Read only')).toBeVisible()
  })
})
