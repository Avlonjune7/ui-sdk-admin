import { useSyncExternalStore } from 'react'
import { createAgent } from '@ui-sdk/react/agent'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { userEvent } from 'vitest/browser'
import { apps } from './data/apps'
import { Apps } from './index'

type AppsSearch = {
  filter?: string
  type?: 'all' | 'connected' | 'notConnected'
  sort?: 'asc' | 'desc'
}

const routerStore = vi.hoisted(() => {
  let search: AppsSearch = {}
  const listeners = new Set<() => void>()

  return {
    getSearch: () => search,
    setSearch: (next: AppsSearch) => {
      search = next
      for (const listener of listeners) listener()
    },
    subscribe: (listener: () => void) => {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
  }
})

vi.mock('@tanstack/react-router', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@tanstack/react-router')>()
  return {
    ...actual,
    getRouteApi: () => ({
      useSearch: () =>
        useSyncExternalStore(routerStore.subscribe, routerStore.getSearch),
      useNavigate:
        () =>
        (opts: { search: AppsSearch | ((prev: AppsSearch) => AppsSearch) }) => {
          const next =
            typeof opts.search === 'function'
              ? opts.search(routerStore.getSearch())
              : opts.search
          const cleaned = Object.fromEntries(
            Object.entries(next).filter(([, v]) => v !== undefined)
          ) as AppsSearch
          routerStore.setSearch(cleaned)
        },
    }),
  }
})

vi.mock('@/components/layout/header', () => ({
  Header: ({ children }: { children: React.ReactNode }) => (
    <header>{children}</header>
  ),
}))
vi.mock('@/components/layout/header-actions', () => ({
  HeaderActions: () => null,
}))

const agent = createAgent()

describe('Apps page', () => {
  beforeEach(() => {
    routerStore.setSearch({})
  })

  it('sorts without mutating source apps array and exposes unique control labels to UI SDK agent', async () => {
    const originalOrder = apps.map((app) => app.name)
    const screen = await render(<Apps />)

    const snapshot = agent
      .snapshot()
      .filter(
        (entry) =>
          !entry.offPage &&
          entry.component !== 'more' &&
          entry.component !== 'closed'
      )
    for (const entry of snapshot) {
      expect(entry.label, `${entry.component} ${entry.ref}`).toBeTruthy()
    }
    const buttonLabels = snapshot
      .filter((entry) => entry.component === 'button')
      .map((entry) => entry.label)
    expect(new Set(buttonLabels).size).toBe(buttonLabels.length)

    await userEvent.click(screen.getByRole('combobox', { name: 'Sort apps' }))
    await userEvent.click(screen.getByRole('option', { name: 'Descending' }))

    expect(apps.map((app) => app.name)).toEqual(originalOrder)
    const headings = [
      ...screen.container.querySelectorAll<HTMLElement>('ul h2'),
    ].map((h) => h.textContent)
    expect(
      headings[0]?.localeCompare(headings[headings.length - 1] ?? '')
    ).toBeGreaterThan(0)
  })

  it('syncs filter and type with URL changes (Back/Forward) and resets from EmptyState', async () => {
    const screen = await render(<Apps />)

    await userEvent.fill(
      screen.getByRole('textbox', { name: 'Filter apps' }),
      'nonexistent-integration-xyz'
    )

    await expect.element(screen.getByText('No apps found.')).toBeVisible()

    await userEvent.click(screen.getByRole('button', { name: 'Reset filters' }))
    await expect
      .element(screen.getByRole('textbox', { name: 'Filter apps' }))
      .toHaveValue('')
    expect(routerStore.getSearch()).toEqual({})

    routerStore.setSearch({ filter: 'GitHub', type: 'notConnected' })
    await expect
      .element(screen.getByRole('textbox', { name: 'Filter apps' }))
      .toHaveValue('GitHub')
  })
})
