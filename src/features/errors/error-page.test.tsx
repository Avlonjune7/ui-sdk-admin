import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import {
  createMemoryHistory,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router'
import { routeTree } from '@/routeTree.gen'
import { expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { page } from 'vitest/browser'
import { ThemeProvider } from '@/context/theme-provider'

it.each([
  ['/errors/unauthorized', '401'],
  ['/errors/forbidden', '403'],
  ['/errors/not-found', '404'],
  ['/errors/internal-server-error', '500'],
  ['/errors/maintenance-error', '503'],
  ['/404', '404'],
])('centers %s in its available area', async (path, code) => {
  vi.stubEnv('VITE_AUTH_REQUIRED', 'false')
  await page.viewport(1280, 900)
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
  const heading = screen.getByRole('heading', { name: code })
  await expect.element(heading).toBeVisible()
  const area = path.startsWith('/errors/')
    ? screen.getByRole('main').element().getBoundingClientRect()
    : new DOMRect(0, 0, window.innerWidth, window.innerHeight)
  const title = heading.element().getBoundingClientRect()
  const actions = heading
    .element()
    .parentElement!.lastElementChild!.getBoundingClientRect()
  expect(title.left - area.left).toBeCloseTo(area.right - title.right, 0)
  expect(actions.left - area.left).toBeCloseTo(area.right - actions.right, 0)
  expect(title.top - area.top).toBeCloseTo(area.bottom - actions.bottom, 0)
})
