import { getRouteApi } from '@tanstack/react-router'
import { Kanban, Table2 } from 'lucide-react'
import {
  SegmentedControl,
  SegmentedControlItem,
} from '@/components/ui/segmented-control'
import { Header } from '@/components/layout/header'
import { HeaderActions } from '@/components/layout/header-actions'
import { Main } from '@/components/layout/main'
import { TasksDialogs } from './components/tasks-dialogs'
import { TasksKanban } from './components/tasks-kanban'
import { TasksPrimaryButtons } from './components/tasks-primary-buttons'
import { TasksProvider } from './components/tasks-provider'
import { TasksTable } from './components/tasks-table'
import { useTasksStore } from './data/tasks-store'

const route = getRouteApi('/_authenticated/tasks/')

export function Tasks() {
  const search = route.useSearch()
  const navigate = route.useNavigate()
  const tasks = useTasksStore((s) => s.tasks)
  const activeView = search.view ?? 'table'

  return (
    <TasksProvider>
      <Header fixed>
        <HeaderActions />
      </Header>

      <Main className='flex flex-1 flex-col gap-4 sm:gap-6'>
        <div className='flex flex-wrap items-end justify-between gap-3'>
          <div>
            <h1 className='text-2xl font-semibold tracking-tight'>Tasks</h1>
            <p className='text-muted-foreground'>
              Switch between paginated table and Kanban status board with synced
              URL filters.
            </p>
          </div>
          <div className='flex flex-wrap items-center gap-2'>
            <SegmentedControl
              aria-label='Task layout view'
              value={activeView}
              onValueChange={(next) => {
                if (!next) return
                void navigate({
                  search: (prev) => ({
                    ...prev,
                    view: next === 'board' ? 'board' : undefined,
                  }),
                })
              }}
            >
              <SegmentedControlItem className='gap-1' value='table'>
                <Table2 aria-hidden='true' />
                Table
              </SegmentedControlItem>
              <SegmentedControlItem className='gap-1' value='board'>
                <Kanban aria-hidden='true' />
                Board
              </SegmentedControlItem>
            </SegmentedControl>
            <TasksPrimaryButtons />
          </div>
        </div>
        {activeView === 'board' ? (
          <TasksKanban data={tasks} />
        ) : (
          <TasksTable data={tasks} />
        )}
      </Main>

      <TasksDialogs />
    </TasksProvider>
  )
}
