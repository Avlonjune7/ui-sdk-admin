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

vi.mock('@/components/layout/header', () => ({
  Header: ({ children }: { children: React.ReactNode }) => (
    <header>{children}</header>
  ),
}))
vi.mock('@/components/layout/header-actions', () => ({
  HeaderActions: () => null,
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
    validateSearch: (search: Record<string, unknown>) => ({
      view:
        search.view === 'board' || search.view === 'table'
          ? search.view
          : undefined,
      filter: typeof search.filter === 'string' ? search.filter : undefined,
      page: typeof search.page === 'number' ? search.page : undefined,
      pageSize:
        typeof search.pageSize === 'number' ? search.pageSize : undefined,
      status: Array.isArray(search.status)
        ? (search.status as string[])
        : undefined,
      priority: Array.isArray(search.priority)
        ? (search.priority as string[])
        : undefined,
    }),
    component: Tasks,
  })
  const taskDetailRoute = createRoute({
    getParentRoute: () => authRoute,
    path: '/tasks/$taskId',
    component: function DetailWrapper() {
      const { taskId } = taskDetailRoute.useParams()
      return <TaskDetail taskId={taskId} />
    },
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

  it('renders TaskDetail Breadcrumb, advances workflow Stepper, appends Timeline note, and enforces data-agent-confirm on delete', async () => {
    const router = buildTasksRouter('/tasks/TASK-1001')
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
  })
})
