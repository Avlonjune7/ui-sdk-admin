import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import {
  createMemoryHistory,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router'
import { routeTree } from '@/routeTree.gen'
import { afterEach, expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { page } from 'vitest/browser'
import { ThemeProvider } from '@/context/theme-provider'
import { settingsLinks } from '@/components/layout/data/settings-links'

afterEach(async () => {
  await page.viewport(1280, 900)
})

it.each([
  [settingsLinks.profile.link.to, 'Update profile'],
  [settingsLinks.account.link.to, 'Update account'],
  [settingsLinks.notifications.link.to, 'Update notifications'],
  [settingsLinks.display.link.to, 'Update display'],
  [settingsLinks.billing.link.to, 'Change plan'],
  [settingsLinks.apiKeys.link.to, 'Create API key'],
] as const)(
  'keeps %s actions reachable on short screens',
  async (path, name) => {
    vi.stubEnv('VITE_AUTH_REQUIRED', 'false')
    await page.viewport(844, 390)
    const queryClient = new QueryClient()
    const router = createRouter({
      routeTree,
      context: { queryClient },
      history: createMemoryHistory({ initialEntries: [path] }),
    })
    const screen = await render(
      <QueryClientProvider client={queryClient}>
        <ThemeProvider>
          <RouterProvider router={router} />
        </ThemeProvider>
      </QueryClientProvider>
    )
    const action = screen.getByRole('button', { name, exact: true })
    await expect.element(action).toBeVisible()
    await document.fonts.ready
    const button = action.element()
    for (const height of [390, 320]) {
      if (height !== innerHeight) await page.viewport(844, height)
      // scrollIntoView can move overflow-hidden ancestors that touch and wheel cannot.
      window.scrollBy(0, button.getBoundingClientRect().top - innerHeight / 2)
      const rect = button.getBoundingClientRect()
      for (const y of [rect.top + 1, rect.bottom - 1]) {
        expect(
          button.contains(
            document.elementFromPoint(rect.left + rect.width / 2, y)
          )
        ).toBe(true)
      }
      expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(
        innerWidth
      )
    }
  }
)
