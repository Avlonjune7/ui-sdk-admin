import { format } from 'date-fns'
import { getRouteApi, Link } from '@tanstack/react-router'
import { MoreHorizontal, Plus, RotateCcw } from 'lucide-react'
import { getDisplayNameInitials } from '@/lib/utils'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from '@/components/ui/hover-card'
import { Input } from '@/components/ui/input'
import { toast } from '@/components/ui/toast'
import { EmptyState } from '@/components/empty-state'
import { labels, priorities, statuses } from '../data/data'
import { type Task } from '../data/schema'
import { useTasksStore } from '../data/tasks-store'
import { useTasks } from './tasks-provider'

const route = getRouteApi('/_authenticated/tasks/')

export function TasksKanban({ data }: { data: Task[] }) {
  const search = route.useSearch()
  const navigate = route.useNavigate()
  const updateTask = useTasksStore((s) => s.updateTask)
  const { setOpen, setCurrentRow, setDefaultStatus } = useTasks()

  const filterText = (search.filter ?? '').trim().toLowerCase()
  const activePriorities = search.priority ?? []
  const activeStatuses = search.status ?? []
  const isFiltered =
    Boolean(filterText) ||
    activePriorities.length > 0 ||
    activeStatuses.length > 0

  const filteredTasks = data.filter((task) => {
    if (
      filterText &&
      !task.id.toLowerCase().includes(filterText) &&
      !task.title.toLowerCase().includes(filterText)
    ) {
      return false
    }
    if (
      activePriorities.length > 0 &&
      !activePriorities.includes(
        task.priority as (typeof activePriorities)[number]
      )
    ) {
      return false
    }
    if (
      activeStatuses.length > 0 &&
      !activeStatuses.includes(task.status as (typeof activeStatuses)[number])
    ) {
      return false
    }
    return true
  })

  const visibleColumns =
    activeStatuses.length > 0
      ? statuses.filter((s) => activeStatuses.includes(s.value))
      : statuses

  return (
    <div className='flex flex-1 flex-col gap-4'>
      <div className='flex flex-wrap items-center gap-2'>
        <Input
          aria-label='Filter board tasks'
          placeholder='Filter by title or ID...'
          value={search.filter ?? ''}
          onChange={(event) => {
            const raw = event.target.value
            const trimmed = raw.trim()
            void navigate({
              search: (prev) => ({
                ...prev,
                filter: trimmed ? raw : undefined,
                page: undefined,
              }),
            })
          }}
          className='h-8 w-44 lg:w-64'
        />
        {isFiltered && (
          <Button
            type='button'
            variant='ghost'
            size='sm'
            className='h-8 px-2.5'
            onClick={() => {
              void navigate({
                search: (prev) => ({
                  view: prev.view,
                }),
              })
            }}
          >
            <RotateCcw className='size-3.5' aria-hidden='true' />
            Reset
          </Button>
        )}
        <span className='ms-auto text-xs text-muted-foreground tabular-nums'>
          {filteredTasks.length} tasks across {visibleColumns.length} columns
        </span>
      </div>

      {filteredTasks.length === 0 && isFiltered ? (
        <div className='rounded-xl border bg-card'>
          <EmptyState
            description='No tasks match your current board filters.'
            action={
              <Button
                type='button'
                variant='outline'
                size='sm'
                onClick={() => {
                  void navigate({
                    search: (prev) => ({
                      view: prev.view,
                    }),
                  })
                }}
              >
                Reset filters
              </Button>
            }
          />
        </div>
      ) : (
        <div className='grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-5'>
          {visibleColumns.map((column) => {
            const columnTasks = filteredTasks.filter(
              (task) => task.status === column.value
            )
            const StatusIcon = column.icon

            return (
              <section
                key={column.value}
                aria-label={`${column.label} column`}
                className='flex min-h-72 flex-col rounded-xl border bg-muted/35 p-2.5'
              >
                <div className='mb-2.5 flex items-center justify-between gap-2 px-1'>
                  <div className='flex items-center gap-2'>
                    <StatusIcon
                      className='size-4 text-muted-foreground'
                      aria-hidden='true'
                    />
                    <h2 className='text-sm font-semibold'>{column.label}</h2>
                    <Badge
                      variant='secondary'
                      className='px-1.5 py-0 text-xs tabular-nums'
                    >
                      {columnTasks.length}
                    </Badge>
                  </div>
                  <Button
                    type='button'
                    variant='ghost'
                    size='icon'
                    aria-label={`Add task to ${column.label}`}
                    className='size-7'
                    onClick={() => {
                      setDefaultStatus(column.value)
                      setOpen('create')
                    }}
                  >
                    <Plus className='size-4' aria-hidden='true' />
                  </Button>
                </div>

                <div className='flex flex-1 flex-col gap-2.5'>
                  {columnTasks.slice(0, 8).map((task) => {
                    const labelMeta = labels.find((l) => l.value === task.label)
                    const priorityMeta = priorities.find(
                      (p) => p.value === task.priority
                    )
                    const PriorityIcon = priorityMeta?.icon

                    return (
                      <article
                        key={task.id}
                        className='flex flex-col gap-2.5 rounded-xl border bg-card p-3 transition-colors hover:border-control'
                      >
                        <div className='flex items-center justify-between gap-2'>
                          <HoverCard delay={250} closeDelay={120}>
                            <HoverCardTrigger
                              render={
                                <Link
                                  to='/tasks/$taskId'
                                  params={{ taskId: task.id }}
                                  className='text-xs font-medium text-muted-foreground hover:text-foreground hover:underline'
                                />
                              }
                            >
                              {task.id}
                            </HoverCardTrigger>
                            <HoverCardContent className='w-68'>
                              <p className='text-xs font-semibold text-muted-foreground'>
                                {task.id}
                              </p>
                              <p className='mt-1 text-sm font-medium'>
                                {task.title}
                              </p>
                              {task.dueDate && (
                                <p className='mt-2 text-xs text-muted-foreground tabular-nums'>
                                  Due {format(task.dueDate, 'MMM d, yyyy')}
                                </p>
                              )}
                            </HoverCardContent>
                          </HoverCard>

                          <DropdownMenu modal={false}>
                            <DropdownMenuTrigger
                              render={
                                <Button
                                  type='button'
                                  variant='ghost'
                                  size='icon'
                                  aria-label={`Board actions for ${task.id}`}
                                  className='size-7'
                                />
                              }
                            >
                              <MoreHorizontal
                                className='size-4'
                                aria-hidden='true'
                              />
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align='end' className='w-44'>
                              <DropdownMenuItem
                                render={
                                  <Link
                                    to='/tasks/$taskId'
                                    params={{ taskId: task.id }}
                                  />
                                }
                              >
                                View details
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() => {
                                  setCurrentRow(task)
                                  setOpen('update')
                                }}
                              >
                                Edit task
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuGroup>
                                <DropdownMenuLabel className='text-xs text-muted-foreground'>
                                  Move status
                                </DropdownMenuLabel>
                                {statuses
                                  .filter((s) => s.value !== task.status)
                                  .map((target) => (
                                    <DropdownMenuItem
                                      key={target.value}
                                      onClick={() => {
                                        updateTask(task.id, {
                                          status: target.value,
                                        })
                                        toast.success(
                                          `Moved ${task.id} to ${target.label}`
                                        )
                                      }}
                                    >
                                      {target.label}
                                    </DropdownMenuItem>
                                  ))}
                              </DropdownMenuGroup>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem
                                variant='destructive'
                                onClick={() => {
                                  setCurrentRow(task)
                                  setOpen('delete')
                                }}
                              >
                                Delete task
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>

                        <Link
                          to='/tasks/$taskId'
                          params={{ taskId: task.id }}
                          className='line-clamp-2 text-sm leading-snug font-medium hover:underline'
                        >
                          {task.title}
                        </Link>

                        <div className='mt-auto flex items-center justify-between gap-2 pt-1'>
                          <div className='flex min-w-0 flex-wrap items-center gap-1.5'>
                            {labelMeta && (
                              <Badge
                                variant='outline'
                                className='px-1.5 py-0 text-[11px]'
                              >
                                {labelMeta.label}
                              </Badge>
                            )}
                            {priorityMeta && PriorityIcon && (
                              <span className='inline-flex items-center gap-1 text-xs whitespace-nowrap text-muted-foreground'>
                                <PriorityIcon
                                  className='size-3.5 shrink-0'
                                  aria-hidden='true'
                                />
                                {priorityMeta.label}
                              </span>
                            )}
                          </div>
                          {task.assignee && (
                            <Avatar
                              className='size-6 shrink-0 border text-[10px]'
                              title={task.assignee}
                            >
                              <AvatarFallback>
                                {getDisplayNameInitials(task.assignee)}
                              </AvatarFallback>
                            </Avatar>
                          )}
                        </div>
                      </article>
                    )
                  })}
                  {columnTasks.length > 8 && (
                    <p className='px-1 pt-1 text-center text-xs text-muted-foreground tabular-nums'>
                      +{columnTasks.length - 8} more in table view
                    </p>
                  )}
                </div>
              </section>
            )
          })}
        </div>
      )}
    </div>
  )
}
