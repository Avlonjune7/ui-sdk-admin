import { createAgent } from '@ui-sdk/react/agent'
import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  Outlet,
  RouterProvider,
} from '@tanstack/react-router'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { userEvent } from 'vitest/browser'
import { Toaster } from '@/components/ui/toast'
import { useTasksStore } from './data/tasks-store'
import { TaskDetail } from './detail/task-detail'
import { Tasks } from './index'
import { taskSearchSchema } from './task-search'

vi.mock('@/components/layout/app-header', () => ({
  AppHeader: () => <header />,
}))

let approveDestructive = false
const agent = createAgent({
  allow: (step) => !step.confirm || approveDestructive,
})

function buildTasksRouter(initialEntry: string) {
  const rootRoute = createRootRoute({
    component: () => (
      <>
        <Toaster />
        <Outlet />
      </>
    ),
  })
  const authRoute = createRoute({
    getParentRoute: () => rootRoute,
    id: '_authenticated',
    component: () => <Outlet />,
  })
  const tasksIndexRoute = createRoute({
    getParentRoute: () => authRoute,
    path: '/tasks/',
    validateSearch: taskSearchSchema,
    component: Tasks,
  })
  const taskDetailRoute = createRoute({
    getParentRoute: () => authRoute,
    path: '/tasks/$taskId',
    validateSearch: taskSearchSchema,
    component: TaskDetail,
  })

  const routeTree = rootRoute.addChildren([
    authRoute.addChildren([tasksIndexRoute, taskDetailRoute]),
  ])
  return createRouter({
    routeTree,
    history: createMemoryHistory({ initialEntries: [initialEntry] }),
  })
}

describe('Tasks Kanban & Detail views', () => {
  beforeEach(() => {
    approveDestructive = false
    useTasksStore.getState().resetTasks()
  })

  it('switches between Table and Board view synced to URL search and moves card status', async () => {
    const router = buildTasksRouter('/tasks')
    const screen = await render(<RouterProvider router={router} />)

    await expect
      .element(screen.getByRole('radio', { name: 'Table' }))
      .toBeChecked()

    await userEvent.click(screen.getByRole('radio', { name: 'Board' }))
    expect(router.state.location.searchStr).toContain('view=board')
    await expect
      .element(screen.getByRole('region', { name: 'Todo column' }))
      .toBeVisible()

    await userEvent.fill(
      screen.getByRole('textbox', { name: 'Filter board tasks' }),
      'TASK-1001'
    )
    await userEvent.click(
      screen.getByRole('button', { name: 'Board actions for TASK-1001' })
    )
    await userEvent.click(screen.getByRole('menuitem', { name: 'Done' }))

    expect(
      useTasksStore.getState().tasks.find((t) => t.id === 'TASK-1001')?.status
    ).toBe('done')
  })

  it.each([
    ['/tasks', 'Open menu for TASK-1001', 'Delete', 'Open menu for TASK-1002'],
    [
      '/tasks?view=board',
      'Board actions for TASK-1001',
      'Delete task',
      'Board actions for TASK-1006',
    ],
    ['/tasks?filter=TASK-1001', 'Open menu for TASK-1001', 'Delete', 'Create'],
  ])(
    'restores focus after cancelling or deleting in %s',
    async (entry, name, action, next) => {
      const router = buildTasksRouter(entry)
      const screen = await render(<RouterProvider router={router} />)
      const trigger = screen.getByRole('button', { name })
      const openDialog = async () => {
        await trigger.click()
        await screen
          .getByRole('menuitem', { name: action, exact: true })
          .click()
        await expect.element(screen.getByRole('alertdialog')).toBeVisible()
      }
      await openDialog()
      await userEvent.keyboard('{Escape}')
      await expect.element(trigger).toHaveFocus()
      await openDialog()
      await screen.getByRole('button', { name: 'Delete', exact: true }).click()
      await expect.element(trigger).not.toBeInTheDocument()
      await expect
        .element(screen.getByRole('button', { name: next, exact: true }))
        .toHaveFocus()
    }
  )

  it('returns focus after cancelling a column draft and starts the next dialog clean', async () => {
    const router = buildTasksRouter('/tasks?view=board&filter=TASK-1001')
    const screen = await render(<RouterProvider router={router} />)
    const add = screen.getByRole('button', { name: 'Add task to Todo' })
    const status = screen.getByRole('combobox', { name: 'Status' })
    const title = screen.getByRole('textbox', { name: 'Title' })
    await userEvent.click(add)
    await expect.element(status).toHaveTextContent('Todo')
    await userEvent.fill(title, 'Unsaved column draft')
    await userEvent.keyboard('{Escape}')
    await expect.element(add).toHaveFocus()
    await userEvent.click(
      screen.getByRole('button', { name: 'Create', exact: true })
    )
    await expect.element(status).toHaveTextContent('Select dropdown')
    await expect.element(title).toHaveValue('')
  })

  it('uses one history entry while typing on the board and resets only filters and page', async () => {
    const router = buildTasksRouter(
      '/tasks?view=board&page=2&pageSize=20&sortBy=title&sortOrder=asc&status=%5B%22todo%22%5D'
    )
    const screen = await render(<RouterProvider router={router} />)
    const input = screen.getByRole('textbox', { name: 'Filter board tasks' })
    const initialLength = router.history.length
    await userEvent.fill(input, 'TASK')
    await userEvent.fill(input, '  TASK-99999 ')
    await expect.element(input).toHaveValue('  TASK-99999 ')
    expect(router.history.length).toBe(initialLength + 1)
    const view = {
      view: 'board',
      pageSize: 20,
      sortBy: 'title',
      sortOrder: 'asc',
    }
    expect(router.state.location.search).toEqual({
      ...view,
      status: ['todo'],
      filter: 'TASK-99999',
    })

    await userEvent.click(screen.getByRole('button', { name: 'Reset filters' }))
    expect(router.state.location.search).toEqual(view)
    await expect.element(input).toHaveValue('')
    router.history.back()
    await expect.element(input).toHaveValue('TASK-99999')
    await userEvent.click(
      screen.getByRole('button', { name: 'Reset', exact: true })
    )
    expect(router.state.location.search).toEqual(view)
    await userEvent.click(screen.getByRole('radio', { name: 'Table' }))
    expect(router.state.location.search).toEqual({
      pageSize: 20,
      sortBy: 'title',
      sortOrder: 'asc',
    })
    await expect
      .element(screen.getByRole('combobox', { name: 'Rows per page' }))
      .toHaveTextContent('20')
  })

  it.each([
    '/tasks?page=2&pageSize=20&sortBy=title&sortOrder=desc',
    '/tasks?view=board&filter=TASK-1001&priority=%5B%22high%22%5D',
  ])(
    'keeps list state on detail and breadcrumb links from %s',
    async (entry) => {
      const router = buildTasksRouter(entry)
      const screen = await render(<RouterProvider router={router} />)
      const link = screen.getByRole('link', { name: /^TASK-\d+$/ }).first()
      await expect.element(link).toBeVisible()
      const search = router.state.location.search
      await userEvent.click(link)
      const breadcrumb = screen.getByRole('link', { name: 'Tasks' })
      await expect.element(breadcrumb).toBeVisible()
      expect(router.state.location.search).toEqual(search)
      await userEvent.click(breadcrumb)
      await expect.element(link).toBeVisible()
      expect(router.state.location.search).toEqual(search)
    }
  )

  it('discards an unsaved note when a different task is opened', async () => {
    const router = buildTasksRouter('/tasks/TASK-1001')
    const screen = await render(<RouterProvider router={router} />)
    const note = screen.getByRole('textbox', { name: 'Activity update note' })
    await userEvent.fill(note, 'Draft for 1001')
    await router.navigate({
      to: '/tasks/$taskId',
      params: { taskId: 'TASK-1002' },
    })
    await expect.element(screen.getByText('TASK-1002').first()).toBeVisible()
    await expect.element(note).toHaveValue('')
  })

  it('renders TaskDetail Breadcrumb, advances workflow Stepper, appends Timeline note, and enforces data-agent-confirm on delete', async () => {
    const router = buildTasksRouter(
      '/tasks/TASK-1001?view=board&filter=TASK-1001'
    )
    const screen = await render(<RouterProvider router={router} />)

    await expect
      .element(screen.getByRole('navigation', { name: 'Breadcrumb' }))
      .toBeVisible()
    await expect.element(screen.getByText('TASK-1001').first()).toBeVisible()

    const visibleSnapshot = agent
      .snapshot()
      .filter(
        (entry) =>
          !entry.offPage &&
          entry.component !== 'more' &&
          entry.component !== 'closed'
      )
    for (const entry of visibleSnapshot) {
      expect(entry.label, `${entry.component} ${entry.ref}`).toBeTruthy()
    }

    const title = 'Confirm acceptance criteria and edge cases'
    const subtask = screen.getByRole('checkbox', { name: title })
    await expect.element(subtask).toBeChecked()
    await screen.getByText(title).click()
    await expect.element(subtask).not.toBeChecked()

    await userEvent.click(screen.getByRole('button', { name: 'Done' }))
    expect(
      useTasksStore.getState().tasks.find((t) => t.id === 'TASK-1001')?.status
    ).toBe('done')

    await userEvent.fill(
      screen.getByRole('textbox', { name: 'Activity update note' }),
      'Verified RTL focus ring and contrast.'
    )
    await userEvent.click(screen.getByRole('button', { name: 'Post update' }))
    await expect
      .element(screen.getByText('Verified RTL focus ring and contrast.'))
      .toBeVisible()

    await userEvent.click(screen.getByRole('button', { name: 'Delete task' }))
    const blockedDelete = await agent.act({
      steps: [{ ref: 'Delete forever', action: 'press' }],
    })
    expect(blockedDelete.ok).toBe(false)
    expect(
      useTasksStore.getState().tasks.some((t) => t.id === 'TASK-1001')
    ).toBe(true)

    approveDestructive = true
    const allowedDelete = await agent.act({
      steps: [{ ref: 'Delete forever', action: 'press' }],
    })
    expect(allowedDelete.ok, allowedDelete.error?.message).toBe(true)
    expect(
      useTasksStore.getState().tasks.some((t) => t.id === 'TASK-1001')
    ).toBe(false)
    await expect
      .element(screen.getByRole('textbox', { name: 'Filter board tasks' }))
      .toHaveValue('TASK-1001')
    expect(router.state.location.search).toEqual({
      view: 'board',
      filter: 'TASK-1001',
    })
  })
})
