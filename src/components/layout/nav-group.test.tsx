import { type ReactNode } from 'react'
import {
  createMemoryHistory,
  createRootRoute,
  createRouter,
  RouterProvider,
  createRoute,
} from '@tanstack/react-router'
import { afterEach, describe, expect, it } from 'vitest'
import { render } from 'vitest-browser-react'
import { page } from 'vitest/browser'
import { useAuthStore } from '@/stores/auth-store'
import { SidebarProvider } from '@/components/ui/sidebar'
import { ProfileDropdown } from '../profile-dropdown'
import { sidebarData } from './data/sidebar-data'
import { NavGroup } from './nav-group'

function renderRouter(url: string, navigation: ReactNode) {
  const root = createRootRoute({ component: () => navigation })
  const routes = [
    '/',
    '/users',
    '/settings',
    '/settings/account',
    '/errors/$error',
  ].map((path) => createRoute({ getParentRoute: () => root, path }))
  const router = createRouter({
    routeTree: root.addChildren(routes),
    history: createMemoryHistory({ initialEntries: [url] }),
  })
  return render(<RouterProvider router={router} />)
}

function renderNav(url: string, { collapsed = false } = {}) {
  return renderRouter(
    url,
    <SidebarProvider defaultOpen={!collapsed}>
      {sidebarData.navGroups.map((group) => (
        <NavGroup key={group.title} {...group} />
      ))}
    </SidebarProvider>
  )
}

afterEach(async () => {
  useAuthStore.getState().auth.reset()
  await page.viewport(1440, 900)
})

describe('NavGroup active item', () => {
  it('keeps a link active when the URL has a hash', async () => {
    await page.viewport(1440, 900)
    const screen = await renderNav('/users#content')

    await expect
      .element(screen.getByRole('link', { name: 'Users' }))
      .toHaveAttribute('data-active', 'true')
    await expect
      .element(screen.getByRole('link', { name: 'Dashboard' }))
      .toHaveAttribute('data-active', 'false')
  })

  it.each(['/settings/account#content', '/settings/account/?x=1#content'])(
    'opens the group and marks only the active child on %s',
    async (url) => {
      await page.viewport(1440, 900)
      const screen = await renderNav(url)

      await expect
        .element(screen.getByRole('button', { name: 'Settings' }))
        .toHaveAttribute('aria-expanded', 'true')
      await expect
        .element(screen.getByRole('link', { name: 'Account' }))
        .toHaveAttribute('data-active', 'true')
      await expect
        .element(screen.getByRole('link', { name: 'Account' }))
        .toHaveAttribute('aria-current', 'page')
      await expect
        .element(screen.getByRole('link', { name: 'Profile' }))
        .not.toHaveAttribute('aria-current')
      await expect
        .element(screen.getByRole('link', { name: 'Profile' }))
        .toHaveAttribute('data-active', 'false')
    }
  )

  it('matches dynamic route parameters when navigating between error examples', async () => {
    const screen = await renderNav('/errors/forbidden?from=home#detail')
    const forbidden = screen.getByRole('link', { name: 'Forbidden' })
    const missing = screen.getByRole('link', { name: 'Not Found' })
    await expect.element(forbidden).toHaveAttribute('data-active', 'true')
    await expect.element(missing).toHaveAttribute('href', '/errors/not-found')
    await missing.click()
    await expect.element(missing).toHaveAttribute('aria-current', 'page')
    await expect.element(missing).toHaveAttribute('data-active', 'true')
    await expect.element(forbidden).not.toHaveAttribute('aria-current')
    await expect.element(forbidden).toHaveAttribute('data-active', 'false')
  })

  it('does not mark the open group trigger active', async () => {
    await page.viewport(1440, 900)
    const screen = await renderNav('/settings/account')

    const trigger = screen.getByRole('button', { name: 'Settings' })
    await expect.element(trigger).toHaveAttribute('aria-expanded', 'true')
    await expect.element(trigger).toHaveAttribute('data-active', 'false')
  })

  it('marks the group trigger active only while the group is closed', async () => {
    await page.viewport(1440, 900)
    const screen = await renderNav('/settings/account')
    const trigger = screen.getByRole('button', { name: 'Settings' })

    await trigger.click()
    await expect.element(trigger).toHaveAttribute('aria-expanded', 'false')
    await expect.element(trigger).toHaveAttribute('data-active', 'true')

    await trigger.click()
    await expect.element(trigger).toHaveAttribute('aria-expanded', 'true')
    await expect.element(trigger).toHaveAttribute('data-active', 'false')
    await expect
      .element(screen.getByRole('link', { name: 'Account' }))
      .toHaveAttribute('data-active', 'true')
  })

  it.each(['/settings/account?x=1', '/settings/account#content'])(
    'marks the collapsed group active on %s',
    async (url) => {
      await page.viewport(1440, 900)
      const screen = await renderNav(url, { collapsed: true })

      await expect
        .element(screen.getByRole('button', { name: 'Settings' }))
        .toHaveAttribute('data-active', 'true')
    }
  )

  it('hides role-restricted items and groups when the user lacks the role', async () => {
    const navigation = (
      <SidebarProvider defaultOpen>
        <NavGroup
          title='Admin'
          items={[
            { title: 'Dashboard', link: { to: '/' } },
            {
              title: 'Audit Log',
              link: { to: '/users' },
              roles: ['superadmin'],
            },
          ]}
        />
        <NavGroup
          title='Restricted'
          roles={['superadmin']}
          items={[{ title: 'Reports', link: { to: '/tasks' } }]}
        />
      </SidebarProvider>
    )

    const screen = await renderRouter('/', navigation)
    expect(screen.container.textContent).not.toContain('Restricted')
    expect(screen.container.textContent).not.toContain('Reports')
    await expect
      .element(screen.getByRole('link', { name: 'Dashboard' }))
      .toBeVisible()
    expect(screen.container.textContent).not.toContain('Audit Log')

    useAuthStore.getState().auth.setUser({
      accountNo: 'ACC-1',
      email: 'root@example.com',
      role: ['superadmin'],
      exp: Date.now() + 60_000,
    })
    useAuthStore.getState().auth.setAccessToken('session')

    await expect
      .element(screen.getByRole('link', { name: 'Reports' }))
      .toBeVisible()
    await expect
      .element(screen.getByRole('link', { name: 'Audit Log' }))
      .toBeVisible()

    useAuthStore.getState().auth.resetAccessToken()
    await expect
      .element(screen.getByRole('link', { name: 'Reports' }))
      .not.toBeInTheDocument()
    await expect
      .element(screen.getByRole('link', { name: 'Audit Log' }))
      .not.toBeInTheDocument()
    await expect
      .element(screen.getByRole('link', { name: 'Dashboard' }))
      .toBeVisible()
  })
})

it('shows the account shortcuts and switches from the demo profile to the session user', async () => {
  const screen = await renderRouter(
    '/settings/account?x=1#content',
    <ProfileDropdown />
  )
  await screen.getByRole('button', { name: 'Open user menu' }).click()
  await expect.element(screen.getByText('satnaingdev@gmail.com')).toBeVisible()
  await expect
    .element(screen.getByRole('menuitem', { name: 'Account' }))
    .toHaveAttribute('aria-current', 'page')
  await expect
    .element(screen.getByRole('menuitem', { name: 'Profile' }))
    .not.toHaveAttribute('aria-current')
  for (const name of ['Notifications', 'Billing', 'API Keys', 'Sign out']) {
    await expect.element(screen.getByRole('menuitem', { name })).toBeVisible()
  }
  useAuthStore.getState().auth.setUser({
    accountNo: 'ACC-1',
    email: 'root@example.com',
    role: ['superadmin'],
    exp: Date.now() + 60_000,
  })
  useAuthStore.getState().auth.setAccessToken('session')
  await expect.element(screen.getByText('root@example.com')).toBeVisible()
  await expect
    .element(screen.getByText('satnaingdev@gmail.com'))
    .not.toBeInTheDocument()
})
