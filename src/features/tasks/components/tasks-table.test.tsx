import { getColumnTexts } from '@/test-utils/data-table'
import { themeRadius } from '@/test-utils/theme'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { page, userEvent } from 'vitest/browser'
import { type NavigateFn } from '@/hooks/use-table-url-state'
import { type Task } from '../data/schema'
import { TasksProvider } from './tasks-provider'
import { TasksTable } from './tasks-table'

const router = vi.hoisted(() => {
  let search: Record<string, unknown> = {}
  const listeners = new Set<() => void>()
  return {
    getSearch: () => search,
    setSearch: (next: Record<string, unknown>) => {
      search = next
      listeners.forEach((listener) => listener())
    },
    subscribe: (listener: () => void) => {
      listeners.add(listener)
      return () => {
        listeners.delete(listener)
      }
    },
  }
})

vi.mock('@tanstack/react-router', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@tanstack/react-router')>()
  const { useSyncExternalStore } = await import('react')
  const { resolveSearch } = await import('@/test-utils/data-table')
  const navigate: NavigateFn = (opts) =>
    router.setSearch(resolveSearch(router.getSearch(), opts.search))

  return {
    ...actual,
    getRouteApi: () => ({
      useSearch: () => useSyncExternalStore(router.subscribe, router.getSearch),
      useNavigate: () => navigate,
    }),
  }
})

// Titles mix case and numbers, so the auto-resolved alphanumeric sort fn
// orders them differently from the unregistered fallback.
const TASKS: Task[] = [
  { id: 'TASK-1001', title: 'fix bug 10', status: 'todo', priority: 'low' },
  { id: 'TASK-1002', title: 'fix bug 2', status: 'done', priority: 'high' },
  { id: 'TASK-1003', title: 'Add tests', status: 'backlog', priority: 'low' },
  { id: 'TASK-1004', title: 'build docs', status: 'todo', priority: 'medium' },
  { id: 'TASK-2005', title: 'Zip logs', status: 'canceled', priority: 'high' },
].map((task) => ({ ...task, label: 'none' }))

// More rows than the ten that 'auto' samples to pick a sort fn.
const SORT_TASKS: Task[] = [
  ...TASKS,
  { id: 'TASK-3006', title: 'clean cache', status: 'in progress' },
  { id: 'TASK-3007', title: 'Deploy app', status: 'done' },
  { id: 'TASK-3008', title: 'enable logs', status: 'backlog' },
  { id: 'TASK-3009', title: 'Group items', status: 'todo' },
  { id: 'TASK-3010', title: 'hide menu', status: 'canceled' },
  { id: 'TASK-3011', title: 'Index pages 3', status: 'done' },
  { id: 'TASK-3012', title: 'join tables', status: 'in progress' },
].map((task, i) => ({
  label: 'none',
  priority: ['low', 'high', 'medium'][i % 3],
  ...task,
}))

function buildTasks(count: number): Task[] {
  return Array.from({ length: count }, (_, i) => ({
    id: `TASK-${3000 + i}`,
    title: `task ${i + 1}`,
    status: 'todo',
    label: 'none',
    priority: 'low',
  }))
}

async function renderTable(data: Task[] = TASKS) {
  return await render(
    <TasksProvider>
      <TasksTable data={data} />
    </TasksProvider>
  )
}

async function sortBy(header: string, direction: 'Asc' | 'Desc') {
  await userEvent.click(
    page.getByRole('columnheader').getByRole('button', { name: header })
  )
  await userEvent.click(page.getByRole('menuitem', { name: direction }))
}

async function toggleFacet(filter: string, option: string) {
  await userEvent.click(page.getByRole('combobox', { name: filter }))
  await userEvent.click(
    page.getByRole('option', { name: new RegExp(`^${option}`) })
  )
  await userEvent.keyboard('{Escape}')
}

describe('TasksTable', () => {
  beforeEach(async () => {
    router.setSearch({})
    await page.viewport(1280, 900)
  })

  it('keeps sortable headings and the current page consistent with their peers', async () => {
    await renderTable(buildTasks(25))
    const heading = page.getByRole('columnheader', {
      name: 'Task',
      exact: true,
    })
    const sort = page
      .getByRole('columnheader')
      .getByRole('button', { name: 'Title' })
    const pageStyle = (n: number) =>
      getComputedStyle(
        page.getByRole('button', { name: `Go to page ${n}` }).element()
      )
    const typography = (element: Element) => {
      const { fontSize, fontWeight, color } = getComputedStyle(element)
      return { fontSize, fontWeight, color }
    }
    expect(typography(sort.element())).toEqual(typography(heading.element()))
    expect(pageStyle(1).borderRadius).toBe(themeRadius())
    expect(pageStyle(1).fontSize).toBe(pageStyle(2).fontSize)
    expect(pageStyle(1).fontWeight).toBe(pageStyle(2).fontWeight)
  })

  describe('sorting', () => {
    it('sorts titles case-insensitively with numbers in numeric order', async () => {
      const { container } = await renderTable(SORT_TASKS)

      await sortBy('Title', 'Asc')
      await expect
        .element(page.getByRole('columnheader', { name: /Title/ }))
        .toHaveAttribute('aria-sort', 'ascending')
      await expect
        .poll(() => getColumnTexts(container, 'Title'))
        .toEqual([
          'Add tests',
          'build docs',
          'clean cache',
          'Deploy app',
          'enable logs',
          'fix bug 2',
          'fix bug 10',
          'Group items',
          'hide menu',
          'Index pages 3',
        ])

      await sortBy('Title', 'Desc')
      await expect
        .element(page.getByRole('columnheader', { name: /Title/ }))
        .toHaveAttribute('aria-sort', 'descending')
      await expect
        .poll(() => getColumnTexts(container, 'Title'))
        .toEqual([
          'Zip logs',
          'join tables',
          'Index pages 3',
          'hide menu',
          'Group items',
          'fix bug 10',
          'fix bug 2',
          'enable logs',
          'Deploy app',
          'clean cache',
        ])
    })

    it('sorts by status', async () => {
      const { container } = await renderTable(SORT_TASKS)

      await sortBy('Status', 'Asc')
      await expect
        .poll(() => getColumnTexts(container, 'Status'))
        .toEqual([
          'Backlog',
          'Backlog',
          'Canceled',
          'Canceled',
          'Done',
          'Done',
          'Done',
          'In Progress',
          'In Progress',
          'Todo',
        ])

      await sortBy('Status', 'Desc')
      await expect
        .poll(() => getColumnTexts(container, 'Status'))
        .toEqual([
          'Todo',
          'Todo',
          'Todo',
          'In Progress',
          'In Progress',
          'Done',
          'Done',
          'Done',
          'Canceled',
          'Canceled',
        ])
    })

    it('sorts by priority', async () => {
      const { container } = await renderTable(SORT_TASKS)

      await sortBy('Priority', 'Asc')
      await expect
        .poll(() => getColumnTexts(container, 'Priority'))
        .toEqual([
          'High',
          'High',
          'High',
          'High',
          'Low',
          'Low',
          'Low',
          'Low',
          'Medium',
          'Medium',
        ])

      await sortBy('Priority', 'Desc')
      await expect
        .poll(() => getColumnTexts(container, 'Priority'))
        .toEqual([
          'Medium',
          'Medium',
          'Medium',
          'Medium',
          'Low',
          'Low',
          'Low',
          'Low',
          'High',
          'High',
        ])
    })

    it('sorts the same way when ten rows or fewer match', async () => {
      const { container } = await renderTable()

      await sortBy('Title', 'Asc')
      await expect
        .poll(() => getColumnTexts(container, 'Title'))
        .toEqual([
          'Add tests',
          'build docs',
          'fix bug 2',
          'fix bug 10',
          'Zip logs',
        ])
    })

    it('only offers sorting on the title, status and priority columns', async () => {
      const { container } = await renderTable()

      await expect
        .poll(() =>
          Array.from(
            container.querySelectorAll('thead button[aria-haspopup="menu"]')
          ).map((button) => button.textContent)
        )
        .toEqual(['Title', 'Status', 'Priority'])
    })
  })

  describe('filtering', () => {
    it('keeps search, active facets and pagination within a narrow content area', async () => {
      await page.viewport(320, 568)
      router.setSearch({ page: 4, status: ['todo'], priority: ['low'] })
      await render(
        <div className='@container/content'>
          <TasksProvider>
            <div className='px-4'>
              <TasksTable data={buildTasks(90)} />
            </div>
          </TasksProvider>
        </div>
      )
      const input = page
        .getByPlaceholder('Filter by title or ID...')
        .element()
        .getBoundingClientRect()
      expect(input.width).toBe(288)
      for (const control of [
        page.getByRole('combobox', { name: 'Status' }),
        page.getByRole('combobox', { name: 'Priority' }),
        page.getByRole('button', { name: 'View' }),
        page.getByRole('button', { name: /Go to previous page/ }),
        page.getByRole('button', { name: /Go to next page/ }),
      ]) {
        const rect = control.first().element().getBoundingClientRect()
        expect(rect.left).toBeGreaterThanOrEqual(input.left)
        expect(rect.right).toBeLessThanOrEqual(input.right)
      }
    })

    it.each(['ltr', 'rtl'])(
      'keeps reset centered in the visible part of a wide empty table (%s)',
      async (dir) => {
        await page.viewport(320, 568)
        router.setSearch({ filter: 'no matching tasks' })
        const { container } = await renderTable()
        const scroller = container.querySelector<HTMLElement>(
          '[data-slot="table-container"]'
        )!
        scroller.dir = dir
        const reset = page.getByRole('button', { name: 'Reset filters' })
        await expect.element(reset).toBeVisible()
        expect(scroller.scrollWidth).toBeGreaterThan(scroller.clientWidth)
        for (const edge of [0, dir === 'rtl' ? -1 : 1]) {
          scroller.scrollLeft = edge * scroller.scrollWidth
          const area = scroller.getBoundingClientRect()
          const button = reset.element().getBoundingClientRect()
          expect(button.left + button.width / 2).toBeCloseTo(
            area.left + area.width / 2,
            0
          )
        }
        await reset.click()
        await expect
          .poll(() => getColumnTexts(container, 'Title'))
          .toHaveLength(TASKS.length)
      }
    )

    it('searches titles and ids, ignoring case', async () => {
      const { container } = await renderTable()
      const searchInput = page.getByPlaceholder('Filter by title or ID...')

      await userEvent.fill(searchInput, 'BUG')
      await expect
        .poll(() => getColumnTexts(container, 'Title'))
        .toEqual(['fix bug 10', 'fix bug 2'])
      expect(router.getSearch()).toEqual({ filter: 'BUG' })

      await userEvent.fill(searchInput, 'task-2')
      await expect
        .poll(() => getColumnTexts(container, 'Title'))
        .toEqual(['Zip logs'])

      await userEvent.fill(searchInput, 'low')
      await expect.element(page.getByText('No results.')).toBeVisible()

      await userEvent.clear(searchInput)
      await expect
        .poll(() => getColumnTexts(container, 'Title'))
        .toHaveLength(5)
      expect(router.getSearch()).toEqual({})
    })

    it('applies a search that comes from the URL', async () => {
      router.setSearch({ filter: 'docs' })
      const { container } = await renderTable()

      await expect
        .element(page.getByPlaceholder('Filter by title or ID...'))
        .toHaveValue('docs')
      await expect
        .poll(() => getColumnTexts(container, 'Title'))
        .toEqual(['build docs'])
    })

    it('ignores spaces before and after the search text', async () => {
      const { container } = await renderTable()
      const searchInput = page.getByPlaceholder('Filter by title or ID...')

      await userEvent.fill(searchInput, 'docs ')
      await expect
        .poll(() => getColumnTexts(container, 'Title'))
        .toEqual(['build docs'])
      await expect.element(searchInput).toHaveValue('docs ')
      expect(router.getSearch()).toEqual({ filter: 'docs' })

      await userEvent.fill(searchInput, ' task-2')
      await expect
        .poll(() => getColumnTexts(container, 'Title'))
        .toEqual(['Zip logs'])
    })

    it('shows every row and no reset button when the search is only spaces', async () => {
      const data: Task[] = [
        ...TASKS,
        {
          id: 'TASK-4000',
          title: 'Refactor',
          status: 'todo',
          label: 'none',
          priority: 'low',
        },
      ]
      const { container } = await renderTable(data)
      const searchInput = page.getByPlaceholder('Filter by title or ID...')

      await userEvent.fill(searchInput, 'fix')
      await expect
        .poll(() => getColumnTexts(container, 'Title'))
        .toHaveLength(2)
      await expect
        .element(page.getByRole('button', { name: 'Reset' }))
        .toBeVisible()

      await userEvent.fill(searchInput, '  ')
      await expect
        .poll(() => getColumnTexts(container, 'Title'))
        .toHaveLength(6)
      expect(router.getSearch()).toEqual({})
      await expect
        .element(page.getByRole('button', { name: 'Reset' }))
        .not.toBeInTheDocument()
    })

    it('filters by status and by priority, alone and together', async () => {
      const { container } = await renderTable()

      await toggleFacet('Status', 'Todo')
      await expect
        .poll(() => getColumnTexts(container, 'Title'))
        .toEqual(['fix bug 10', 'build docs'])

      await toggleFacet('Status', 'Done')
      await expect
        .poll(() => getColumnTexts(container, 'Title'))
        .toEqual(['fix bug 10', 'fix bug 2', 'build docs'])

      await toggleFacet('Priority', 'Low')
      await expect
        .poll(() => getColumnTexts(container, 'Title'))
        .toEqual(['fix bug 10'])
      expect(router.getSearch()).toEqual({
        status: ['todo', 'done'],
        priority: ['low'],
      })
    })

    it('applies status and priority filters that come from the URL', async () => {
      router.setSearch({ status: ['canceled'], priority: ['high'] })
      const { container } = await renderTable()

      await expect
        .poll(() => getColumnTexts(container, 'Title'))
        .toEqual(['Zip logs'])
    })

    it('keeps multiple applied filters distinct from the keyboard highlight', async () => {
      await renderTable()
      await page.getByRole('combobox', { name: 'Status' }).click()
      const todo = page.getByRole('option', { name: /^Todo/ })
      const done = page.getByRole('option', { name: /^Done/ })
      await todo.click()
      await done.click()
      await userEvent.keyboard('{ArrowDown}')
      await expect
        .element(page.getByRole('listbox'))
        .toHaveAttribute('aria-multiselectable', 'true')
      await expect.element(todo).toHaveAttribute('aria-selected', 'true')
      await expect.element(done).toHaveAttribute('aria-selected', 'true')
      const canceled = page.getByRole('option', { name: /^Canceled/ })
      await expect.element(canceled).toHaveAttribute('data-highlighted')
      await expect.element(canceled).toHaveAttribute('aria-selected', 'false')
      await userEvent.keyboard('{Tab}')
      await expect
        .element(page.getByRole('button', { name: 'Clear Status filters' }))
        .toHaveFocus()
      await userEvent.keyboard('{Enter}')
      expect(router.getSearch()).toEqual({})
    })

    it('shows how many rows each option has', async () => {
      await renderTable()

      await userEvent.click(page.getByRole('combobox', { name: 'Status' }))
      await expect
        .element(page.getByRole('option', { name: /^Todo/ }))
        .toHaveTextContent('Todo2')
      await expect
        .element(page.getByRole('option', { name: /^Done/ }))
        .toHaveTextContent('Done1')
      await expect
        .element(page.getByRole('option', { name: /^In Progress/ }))
        .toMatchTextContent(/^In Progress$/)
    })

    it('clears the search and the filters with the reset button', async () => {
      router.setSearch({ filter: 'fix', status: ['todo'] })
      const { container } = await renderTable()

      await expect
        .poll(() => getColumnTexts(container, 'Title'))
        .toEqual(['fix bug 10'])

      await userEvent.click(page.getByRole('button', { name: 'Reset' }))
      await expect
        .poll(() => getColumnTexts(container, 'Title'))
        .toHaveLength(5)
      expect(router.getSearch()).toEqual({})
      await expect
        .element(page.getByPlaceholder('Filter by title or ID...'))
        .toHaveValue('')
    })
  })

  describe('pagination', () => {
    it('keeps the requested page while loading and removes only the page when results are empty', async () => {
      router.setSearch({ page: 9, pageSize: 20, filter: 'no match' })
      const screen = await render(
        <TasksProvider>
          <TasksTable data={[]} isLoading />
        </TasksProvider>
      )
      expect(router.getSearch().page).toBe(9)

      await screen.rerender(
        <TasksProvider>
          <TasksTable data={TASKS} />
        </TasksProvider>
      )
      await expect.element(page.getByText('No results.')).toBeVisible()
      expect(router.getSearch()).toEqual({ pageSize: 20, filter: 'no match' })
      await expect
        .element(page.getByText(/Page \d+ of 0/).first())
        .not.toBeInTheDocument()
      await expect
        .element(page.getByRole('button', { name: 'Go to next page' }))
        .not.toBeInTheDocument()
    })

    it('reads the page from the URL and moves between pages', async () => {
      router.setSearch({ page: 2 })
      const { container } = await renderTable(buildTasks(25))

      await expect.element(page.getByText('Page 2 of 3').first()).toBeVisible()
      await expect
        .element(
          page.getByRole('button', { name: 'Go to page 2', exact: true })
        )
        .toHaveAttribute('aria-current', 'page')
      await expect
        .poll(() => getColumnTexts(container, 'Title')?.[0])
        .toBe('task 11')

      await userEvent.click(
        page.getByRole('button', { name: 'Go to next page' })
      )
      await expect.element(page.getByText('Page 3 of 3').first()).toBeVisible()
      await expect
        .element(
          page.getByRole('button', { name: 'Go to page 3', exact: true })
        )
        .toHaveAttribute('aria-current', 'page')
      await expect
        .poll(() => getColumnTexts(container, 'Title'))
        .toHaveLength(5)
      expect(router.getSearch()).toEqual({ page: 3 })

      await userEvent.click(
        page.getByRole('button', { name: 'Go to first page' })
      )
      await expect.element(page.getByText('Page 1 of 3').first()).toBeVisible()
      expect(router.getSearch()).toEqual({})
    })

    it('changes the page size', async () => {
      const { container } = await renderTable(buildTasks(25))

      await userEvent.click(
        page.getByRole('combobox', { name: 'Rows per page' })
      )
      await userEvent.click(page.getByRole('option', { name: '30' }))

      await expect.element(page.getByText('Page 1 of 1').first()).toBeVisible()
      await expect
        .poll(() => getColumnTexts(container, 'Title'))
        .toHaveLength(25)
      expect(router.getSearch()).toEqual({ pageSize: 30 })
    })

    it('returns to the first page when the search or the sorting changes', async () => {
      router.setSearch({ page: 3 })
      await renderTable(buildTasks(25))

      await sortBy('Title', 'Desc')
      await expect.element(page.getByText('Page 1 of 3').first()).toBeVisible()

      await userEvent.click(
        page.getByRole('button', { name: 'Go to last page' })
      )
      await expect.element(page.getByText('Page 3 of 3').first()).toBeVisible()

      await userEvent.fill(
        page.getByPlaceholder('Filter by title or ID...'),
        'task 1'
      )
      await expect.element(page.getByText('Page 1 of 2').first()).toBeVisible()
    })

    it('keeps the page when the URL goes back to a paged search', async () => {
      router.setSearch({ page: 2 })
      await renderTable(buildTasks(25))

      await userEvent.fill(
        page.getByPlaceholder('Filter by title or ID...'),
        'task 1'
      )
      await expect.element(page.getByText('Page 1 of 2').first()).toBeVisible()

      router.setSearch({ page: 2 })
      await expect.element(page.getByText('Page 2 of 3').first()).toBeVisible()
      await expect
        .element(page.getByPlaceholder('Filter by title or ID...'))
        .toHaveValue('')
      expect(router.getSearch()).toEqual({ page: 2 })
    })
  })

  describe('row selection', () => {
    it('keeps selection on the same task across inserts and removals', async () => {
      const screen = await renderTable()
      const selected = page.getByRole('checkbox', {
        name: 'Select row TASK-1002',
      })
      await userEvent.click(selected)

      const setRows = (data: Task[]) =>
        screen.rerender(
          <TasksProvider>
            <TasksTable data={data} />
          </TasksProvider>
        )
      await setRows([...buildTasks(1), ...TASKS])
      await expect.element(selected).toBeChecked()
      await expect
        .element(page.getByRole('checkbox', { name: 'Select row TASK-1001' }))
        .not.toBeChecked()
      await setRows(TASKS.slice(1))
      await expect.element(selected).toBeChecked()
      await setRows(TASKS.slice(2))
      await expect.element(page.getByRole('toolbar')).not.toBeInTheDocument()
      await expect
        .element(page.getByRole('checkbox', { name: 'Select row TASK-1003' }))
        .not.toBeChecked()
    })

    it('keeps the bulk actions on one row at 320px', async () => {
      await page.viewport(320, 568)
      await renderTable()
      await page.getByRole('checkbox', { name: 'Select all' }).click()
      const toolbar = page.getByRole('toolbar')
      const bounds = toolbar.element().getBoundingClientRect()
      expect(bounds.left).toBeGreaterThanOrEqual(0)
      expect(bounds.right).toBeLessThanOrEqual(window.innerWidth)
      const centers = toolbar
        .getByRole('button')
        .elements()
        .map((button) => {
          const rect = button.getBoundingClientRect()
          return rect.top + rect.height / 2
        })
      expect(centers.length).toBeGreaterThan(1)
      expect(Math.max(...centers) - Math.min(...centers)).toBeLessThan(1)
    })

    it('shows the bulk actions for the selected rows', async () => {
      await renderTable()
      const rowCheckboxes = page.getByRole('checkbox', { name: /^Select row / })

      await userEvent.click(rowCheckboxes.nth(1))
      await expect
        .element(page.getByRole('toolbar'))
        .toHaveAccessibleName('Bulk actions for 1 selected task')
      await expect
        .element(page.getByRole('checkbox', { name: 'Select all' }))
        .toHaveAttribute('aria-checked', 'mixed')

      await userEvent.click(page.getByRole('checkbox', { name: 'Select all' }))
      await expect
        .element(page.getByRole('toolbar'))
        .toHaveAccessibleName('Bulk actions for 5 selected tasks')
      await expect
        .element(page.getByRole('checkbox', { name: 'Select all' }))
        .toHaveAttribute('aria-checked', 'true')
      await expect
        .element(page.getByRole('button', { name: 'Delete selected tasks' }))
        .toBeVisible()

      await userEvent.click(
        page.getByRole('button', { name: 'Clear selection' })
      )
      await expect.element(page.getByRole('toolbar')).not.toBeInTheDocument()
    })

    it('invalidates a deletion draft when URL filters change the target IDs', async () => {
      await renderTable()
      await page.getByRole('checkbox', { name: 'Select all' }).click()
      router.setSearch({ filter: 'TASK-1001' })
      await page.getByRole('button', { name: 'Delete selected tasks' }).click()
      const input = page.getByRole('textbox', { name: /Confirm by typing/ })
      const submit = page.getByRole('button', { name: 'Delete', exact: true })
      for (const search of [{ filter: 'TASK-1002' }, {}]) {
        await userEvent.fill(input, 'DELETE')
        await expect.element(submit).toBeEnabled()
        router.setSearch(search)
        await expect.element(input).toHaveValue('')
        await expect.element(submit).toBeDisabled()
      }
      await expect
        .element(page.getByRole('heading', { name: 'Delete 5 tasks' }))
        .toBeVisible()
    })

    it('counts only the selected rows that match the search', async () => {
      await renderTable()

      await userEvent.click(page.getByRole('checkbox', { name: 'Select all' }))
      await userEvent.fill(
        page.getByPlaceholder('Filter by title or ID...'),
        'bug'
      )

      await expect
        .element(page.getByRole('toolbar'))
        .toHaveAccessibleName('Bulk actions for 2 selected tasks')
    })
  })

  describe('column visibility', () => {
    it('lists only the columns that can be hidden', async () => {
      await renderTable()

      await userEvent.click(page.getByRole('button', { name: 'View' }))

      await expect
        .poll(() =>
          page
            .getByRole('menuitemcheckbox')
            .elements()
            .map((item) => item.textContent)
        )
        .toEqual(['title', 'status', 'priority'])
    })

    it('hides and shows a column from the view menu', async () => {
      const { container } = await renderTable()

      await userEvent.click(page.getByRole('button', { name: 'View' }))
      await userEvent.click(
        page.getByRole('menuitemcheckbox', { name: 'priority' })
      )
      await expect.poll(() => getColumnTexts(container, 'Priority')).toBeNull()

      await userEvent.click(page.getByRole('button', { name: 'View' }))
      await userEvent.click(
        page.getByRole('menuitemcheckbox', { name: 'priority' })
      )
      await expect
        .poll(() => getColumnTexts(container, 'Priority'))
        .toHaveLength(5)
    })

    it('restores a hidden column on narrow screens', async () => {
      await page.viewport(320, 568)
      const { container } = await renderTable()

      await userEvent.click(
        page.getByRole('columnheader').getByRole('button', { name: 'Status' })
      )
      await userEvent.click(page.getByRole('menuitem', { name: 'Hide' }))

      await expect.poll(() => getColumnTexts(container, 'Status')).toBeNull()
      await page.getByRole('button', { name: 'View' }).click()
      await page.getByRole('menuitemcheckbox', { name: 'status' }).click()
      await expect
        .poll(() => getColumnTexts(container, 'Status'))
        .toHaveLength(TASKS.length)
    })
  })
})
