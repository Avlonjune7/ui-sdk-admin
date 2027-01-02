import { createAgent } from '@ui-sdk/react/agent'
import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  Outlet,
  RouterProvider,
} from '@tanstack/react-router'
import { clearCookies } from '@/test-utils/cookies'
import { afterEach, expect, it } from 'vitest'
import { render } from 'vitest-browser-react'
import { page, userEvent } from 'vitest/browser'
import { getCookie, removeCookie, setCookie } from '@/lib/cookies'
import { ThemeProvider } from '@/context/theme-provider'
import { AuthenticatedLayout } from './authenticated-layout'
import { Header } from './header'

const agent = createAgent()

async function renderLayout() {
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
  clearCookies(/^(sidebar_state|layout_collapsible|layout_variant)$/)
  document.documentElement.dir = 'ltr'
  await page.viewport(1280, 900)
})

it.each(['ltr', 'rtl'])(
  'starts compact, ignores removed preferences and remembers an explicit toggle (%s)',
  async (direction) => {
    await page.viewport(1280, 900)
    document.documentElement.dir = direction
    removeCookie('sidebar_state')
    setCookie('layout_collapsible', 'offcanvas')
    setCookie('layout_variant', 'floating')
    const screen = await renderLayout()
    const sidebar = screen.container.querySelector('[data-slot="sidebar"]')!
    expect(sidebar.getAttribute('data-variant')).toBe('sidebar')
    expect(sidebar.getAttribute('data-collapsible')).toBe('icon')
    expect(sidebar.querySelector('[data-sidebar="footer"]')).toBeNull()
    const tasks = screen.getByRole('link', { name: 'Tasks' }).element()
    const button = tasks.getBoundingClientRect()
    const icon = tasks.querySelector('svg')!.getBoundingClientRect()
    expect(icon.left + icon.width / 2).toBeCloseTo(
      button.left + button.width / 2
    )
    expect(icon.top + icon.height / 2).toBeCloseTo(
      button.top + button.height / 2
    )
    const triggers = agent
      .snapshot()
      .filter((entry) => !entry.offPage && entry.label === 'Toggle Sidebar')
    expect(triggers).toHaveLength(1)
    const trigger = sidebar.querySelector<HTMLElement>(
      '[data-sidebar="trigger"]'
    )!
    trigger.focus()
    await userEvent.keyboard('{Enter}')
    await expect.element(trigger).toHaveAttribute('aria-expanded', 'true')
    await expect.element(trigger).toHaveFocus()
    expect(getCookie('sidebar_state')).toBe('true')
    await screen.unmount()
    const restored = await renderLayout()
    expect(
      restored.container
        .querySelector('[data-slot="sidebar"]')
        ?.getAttribute('data-state')
    ).toBe('expanded')
  }
)

it('allows scrolling to the last compact link on short screens', async () => {
  await page.viewport(844, 390)
  const screen = await renderLayout()
  const rail = screen.container.querySelector('[data-sidebar="content"]')!
  expect(rail.scrollHeight).toBeGreaterThan(rail.clientHeight)
  expect(getComputedStyle(rail).overflowY).toBe('auto')
  rail.scrollTop = rail.scrollHeight
  const help = screen.getByRole('link', { name: 'Help Center' }).element()
  expect(help.getBoundingClientRect().bottom).toBeLessThanOrEqual(innerHeight)
})

it('keeps links focusable in the compact rail', async () => {
  await page.viewport(1280, 900)
  setCookie('sidebar_state', 'true')
  const screen = await renderLayout()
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

it('closes the RTL mobile sidebar after navigating to account settings', async () => {
  await page.viewport(390, 844)
  document.documentElement.dir = 'rtl'
  const screen = await renderLayout()
  const toggle = screen
    .getByRole('banner')
    .getByRole('button', { name: 'Toggle Sidebar' })
  await toggle.click()
  const sheet = screen.getByRole('dialog', { name: 'Sidebar' })
  const settings = sheet.getByRole('button', { name: 'Settings' })
  const chevron = settings
    .element()
    .querySelector<SVGSVGElement>('svg:last-child')!
  await expect.element(chevron).toHaveStyle({ rotate: '180deg' })
  await settings.click()
  await expect.element(chevron).toHaveStyle({ rotate: '90deg' })
  await sheet.getByRole('link', { name: 'Account' }).click()
  await expect.element(sheet).not.toBeInTheDocument()
  await expect
    .element(screen.getByRole('heading', { name: 'Account settings' }))
    .toBeVisible()
  await expect.element(toggle).toHaveFocus()
})
