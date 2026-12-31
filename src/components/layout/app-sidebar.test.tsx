import { createAgent } from '@ui-sdk/react/agent'
import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  Outlet,
  RouterProvider,
} from '@tanstack/react-router'
import '@/styles/index.css'
import { clearCookies } from '@/test-utils/cookies'
import { afterEach, expect, it } from 'vitest'
import { render } from 'vitest-browser-react'
import { page, userEvent } from 'vitest/browser'
import { setCookie } from '@/lib/cookies'
import { ThemeProvider } from '@/context/theme-provider'
import { AuthenticatedLayout } from './authenticated-layout'
import { Header } from './header'

const agent = createAgent()

async function renderLayout(collapsible: 'icon' | 'offcanvas') {
  setCookie('layout_collapsible', collapsible)
  setCookie('sidebar_state', 'true')
  const root = createRootRoute({
    component: () => (
      <ThemeProvider>
        <AuthenticatedLayout>
          <Header>
            <button type='button'>Page action</button>
          </Header>
          <Outlet />
        </AuthenticatedLayout>
      </ThemeProvider>
    ),
  })
  const home = createRoute({
    getParentRoute: () => root,
    path: '/',
    component: () => <h1>Home page</h1>,
  })
  const account = createRoute({
    getParentRoute: () => root,
    path: '/settings/account',
    component: () => <h1>Account settings</h1>,
  })
  const router = createRouter({
    routeTree: root.addChildren([home, account]),
    history: createMemoryHistory({ initialEntries: ['/'] }),
  })
  const screen = await render(<RouterProvider router={router} />)
  await expect
    .element(screen.getByRole('heading', { name: 'Home page' }))
    .toBeVisible()
  return screen
}

afterEach(async () => {
  clearCookies()
  document.documentElement.dir = 'ltr'
  await page.viewport(1280, 900)
})

it.each(['ltr', 'rtl'])(
  'hands focus between the sidebar and header and skips hidden links in Full layout (%s)',
  async (direction) => {
    await page.viewport(1280, 900)
    document.documentElement.dir = direction
    const screen = await renderLayout('offcanvas')
    const sidebarTrigger = screen.container.querySelector<HTMLElement>(
      '[data-sidebar="trigger"]'
    )!
    const headerTrigger = screen
      .getByRole('banner')
      .getByRole('button', { name: 'Toggle Sidebar' })
    const tasks = screen.getByRole('link', { name: 'Tasks' }).element()
    sidebarTrigger.focus()
    await userEvent.keyboard('{Enter}')
    await expect.element(headerTrigger).toHaveFocus()
    const triggers = agent
      .snapshot()
      .filter((entry) => !entry.offPage && entry.label === 'Toggle Sidebar')
    expect(triggers).toHaveLength(1)
    tasks.focus()
    await expect.element(headerTrigger).toHaveFocus()
    screen.getByRole('link', { name: 'Skip to Main' }).element().focus()
    await userEvent.tab()
    await expect.element(headerTrigger).toHaveFocus()
    await userEvent.keyboard(' ')
    await expect.element(sidebarTrigger).toHaveFocus()

    tasks.focus()
    await userEvent.keyboard('{Control>}b{/Control}')
    await expect.element(headerTrigger).toHaveFocus()
    const action = screen.getByRole('button', { name: 'Page action' })
    action.element().focus()
    await userEvent.keyboard('{Control>}b{/Control}')
    await expect
      .element(sidebarTrigger)
      .toHaveAttribute('aria-expanded', 'true')
    await expect.element(action).toHaveFocus()
  }
)

it('keeps links focusable in the compact rail', async () => {
  await page.viewport(1280, 900)
  const screen = await renderLayout('icon')
  const tasks = screen.getByRole('link', { name: 'Tasks' })
  tasks.element().focus()
  await userEvent.keyboard('{Control>}b{/Control}')
  expect(
    screen.container
      .querySelector('[data-sidebar="trigger"]')
      ?.getAttribute('aria-expanded')
  ).toBe('false')
  await expect.element(tasks).toHaveFocus()
  await userEvent.tab()
  await expect.element(screen.getByRole('link', { name: 'Apps' })).toHaveFocus()
})

it('closes the mobile sidebar after navigating from its account menu', async () => {
  await page.viewport(390, 844)
  const screen = await renderLayout('offcanvas')
  const toggle = screen
    .getByRole('banner')
    .getByRole('button', { name: 'Toggle Sidebar' })
  await toggle.click()
  const sheet = screen.getByRole('dialog', { name: 'Sidebar' })
  await sheet.getByRole('button', { name: /satnaingdev@/ }).click()
  await sheet.getByRole('menuitem', { name: 'Account' }).click()
  await expect.element(sheet).not.toBeInTheDocument()
  await expect
    .element(screen.getByRole('heading', { name: 'Account settings' }))
    .toBeVisible()
  await expect.element(toggle).toHaveFocus()
})
