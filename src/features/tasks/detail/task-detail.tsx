import { useState } from 'react'
import { format } from 'date-fns'
import { getRouteApi, Link, useNavigate } from '@tanstack/react-router'
import {
  ArrowLeft,
  Calendar as CalendarIcon,
  Check,
  Pencil,
  Send,
  Trash2,
  User,
} from 'lucide-react'
import { getDisplayNameInitials } from '@/lib/utils'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Progress,
  ProgressIndicator,
  ProgressLabel,
  ProgressTrack,
  ProgressValue,
} from '@/components/ui/progress'
import {
  Stepper,
  StepperIndicator,
  StepperItem,
  StepperList,
  StepperSeparator,
  StepperTitle,
  StepperTrigger,
} from '@/components/ui/stepper'
import { Textarea } from '@/components/ui/textarea'
import {
  Timeline,
  TimelineConnector,
  TimelineDescription,
  TimelineItem,
  TimelineMarker,
  TimelineTime,
  TimelineTitle,
} from '@/components/ui/timeline'
import { toast } from '@/components/ui/toast'
import { ConfirmDialog } from '@/components/confirm-dialog'
import { EmptyState } from '@/components/empty-state'
import { Header } from '@/components/layout/header'
import { HeaderActions } from '@/components/layout/header-actions'
import { Main } from '@/components/layout/main'
import { TasksMutateDialog } from '../components/tasks-mutate-dialog'
import { labels, priorities, statuses } from '../data/data'
import {
  getTaskActivities,
  getTaskSubtasks,
  useTasksStore,
} from '../data/tasks-store'

const WORKFLOW_STEPS = [
  { value: 'backlog', title: 'Backlog' },
  { value: 'todo', title: 'Todo' },
  { value: 'in progress', title: 'In Progress' },
  { value: 'done', title: 'Done' },
] as const

const route = getRouteApi('/_authenticated/tasks/$taskId')

export function TaskDetail() {
  const { taskId } = route.useParams()
  return <TaskDetailContent key={taskId} taskId={taskId} />
}

function TaskDetailContent({ taskId }: { taskId: string }) {
  const navigate = useNavigate()
  const currentTask = useTasksStore((s) =>
    s.tasks.find((item) => item.id === taskId)
  )
  const subtasksMap = useTasksStore((s) => s.subtasks)
  const activitiesMap = useTasksStore((s) => s.activities)
  const updateTask = useTasksStore((s) => s.updateTask)
  const deleteTask = useTasksStore((s) => s.deleteTask)
  const toggleSubtask = useTasksStore((s) => s.toggleSubtask)
  const addActivityNote = useTasksStore((s) => s.addActivityNote)

  const [editOpen, setEditOpen] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<typeof currentTask>()
  const task = currentTask ?? deleteTarget
  const [noteDraft, setNoteDraft] = useState('')

  if (!task) {
    return (
      <>
        <Header fixed>
          <HeaderActions />
        </Header>
        <Main className='flex flex-1 flex-col justify-center'>
          <EmptyState
            title={`Task ${taskId} not found`}
            description='This task may have been deleted or the URL identifier is invalid.'
            action={
              <Button variant='outline' render={<Link to='/tasks' search />}>
                <ArrowLeft className='size-4 rtl:rotate-180' />
                Back to Tasks
              </Button>
            }
          />
        </Main>
      </>
    )
  }

  const statusMeta = statuses.find((s) => s.value === task.status)
  const priorityMeta = priorities.find((p) => p.value === task.priority)
  const labelMeta = labels.find((l) => l.value === task.label)
  const subtasks = getTaskSubtasks(task, subtasksMap)
  const activities = getTaskActivities(task, activitiesMap)
  const completedCount = subtasks.filter((item) => item.done).length
  const completionPct = Math.round((completedCount / subtasks.length) * 100)
  const isWorkflowStep = WORKFLOW_STEPS.some((s) => s.value === task.status)

  const handlePostNote = (event: React.FormEvent) => {
    event.preventDefault()
    const trimmed = noteDraft.trim()
    if (!trimmed) return
    addActivityNote(task.id, trimmed)
    setNoteDraft('')
    toast.success('Added update to task timeline')
  }

  return (
    <>
      <Header fixed>
        <HeaderActions />
      </Header>

      <Main className='flex flex-1 flex-col gap-6'>
        <div className='flex flex-wrap items-center justify-between gap-3'>
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink render={<Link to='/tasks' search />}>
                  Tasks
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbPage>{task.id}</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>

          <div className='flex items-center gap-2'>
            <Button
              type='button'
              variant='outline'
              size='sm'
              onClick={() => setEditOpen(true)}
            >
              <Pencil className='size-3.5' aria-hidden='true' />
              Edit task
            </Button>
            <Button
              type='button'
              variant='destructive'
              size='sm'
              onClick={() => setDeleteTarget(task)}
            >
              <Trash2 className='size-3.5' aria-hidden='true' />
              Delete task
            </Button>
          </div>
        </div>

        <div className='space-y-2'>
          <div className='flex flex-wrap items-center gap-2'>
            <span className='text-sm font-medium text-muted-foreground'>
              {task.id}
            </span>
            {statusMeta && (
              <Badge variant='outline' className={statusMeta.className}>
                <statusMeta.icon aria-hidden='true' />
                {statusMeta.label}
              </Badge>
            )}
            {labelMeta && <Badge variant='outline'>{labelMeta.label}</Badge>}
          </div>
          <h1 className='text-2xl font-semibold tracking-tight'>
            {task.title}
          </h1>
        </div>

        <Card>
          <CardHeader className='pb-3'>
            <CardTitle className='text-sm font-medium'>
              Workflow Stage
            </CardTitle>
            <CardDescription>
              {isWorkflowStep
                ? 'Select or use arrow keys to transition this task across delivery stages.'
                : 'This task is currently marked as Canceled. Pick any stage below to reopen it.'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Stepper
              aria-label='Task workflow stage'
              linear={false}
              value={isWorkflowStep ? task.status : null}
              onValueChange={(next) => {
                if (next && next !== task.status) {
                  updateTask(task.id, { status: next })
                  const target = WORKFLOW_STEPS.find((s) => s.value === next)
                  toast.success(
                    `Updated ${task.id} stage to ${target?.title ?? next}`
                  )
                }
              }}
            >
              <StepperList>
                {WORKFLOW_STEPS.map((step, index) => {
                  const currentIdx = WORKFLOW_STEPS.findIndex(
                    (s) => s.value === task.status
                  )
                  const isStepDone =
                    currentIdx > index || task.status === 'done'
                  return (
                    <StepperItem
                      key={step.value}
                      value={step.value}
                      completed={isStepDone}
                    >
                      <StepperTrigger>
                        <StepperIndicator>
                          {isStepDone ? (
                            <Check aria-hidden='true' />
                          ) : (
                            index + 1
                          )}
                        </StepperIndicator>
                        <StepperTitle>{step.title}</StepperTitle>
                      </StepperTrigger>
                      {index < WORKFLOW_STEPS.length - 1 && (
                        <StepperSeparator />
                      )}
                    </StepperItem>
                  )
                })}
              </StepperList>
            </Stepper>
          </CardContent>
        </Card>

        <div className='grid grid-cols-1 gap-6 lg:grid-cols-12'>
          <div className='space-y-6 lg:col-span-8'>
            <Card>
              <CardHeader>
                <CardTitle>Specification & Checklist</CardTitle>
                <CardDescription>
                  {task.description ??
                    'Engineering deliverable tracked under current release cycle.'}
                </CardDescription>
              </CardHeader>
              <CardContent className='space-y-5'>
                <Progress value={completionPct}>
                  <div className='flex items-center justify-between gap-2'>
                    <ProgressLabel>Acceptance checklist</ProgressLabel>
                    <ProgressValue>
                      {completedCount} of {subtasks.length} ({completionPct}%)
                    </ProgressValue>
                  </div>
                  <ProgressTrack>
                    <ProgressIndicator />
                  </ProgressTrack>
                </Progress>

                <div className='space-y-2.5'>
                  {subtasks.map((sub) => (
                    <label
                      key={sub.id}
                      className='flex items-center gap-3 rounded-lg border p-3 text-sm transition-colors hover:bg-muted/40'
                    >
                      <Checkbox
                        checked={sub.done}
                        onCheckedChange={() => toggleSubtask(task.id, sub.id)}
                      />
                      <span
                        className={
                          sub.done ? 'text-muted-foreground line-through' : ''
                        }
                      >
                        {sub.title}
                      </span>
                    </label>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Activity Timeline</CardTitle>
                <CardDescription>
                  Chronological status transitions and review notes
                </CardDescription>
              </CardHeader>
              <CardContent className='space-y-6'>
                <Timeline aria-label='Task activity history'>
                  {activities.map((event) => (
                    <TimelineItem
                      key={event.id}
                      value={event.id}
                      status={event.status}
                    >
                      <TimelineMarker>
                        {event.status === 'complete' ? (
                          <Check aria-hidden='true' />
                        ) : undefined}
                      </TimelineMarker>
                      <TimelineConnector />
                      <TimelineTitle>{event.title}</TimelineTitle>
                      <TimelineTime dateTime={event.dateTime}>
                        {event.timestamp}
                      </TimelineTime>
                      <TimelineDescription>
                        {event.description}
                      </TimelineDescription>
                    </TimelineItem>
                  ))}
                </Timeline>

                <form
                  onSubmit={handlePostNote}
                  className='space-y-3 border-t pt-4'
                >
                  <Textarea
                    aria-label='Activity update note'
                    placeholder='Add an engineering update or verification note...'
                    value={noteDraft}
                    onChange={(event) => setNoteDraft(event.target.value)}
                    rows={3}
                  />
                  <div className='flex justify-end'>
                    <Button
                      type='submit'
                      size='sm'
                      disabled={!noteDraft.trim()}
                    >
                      <Send className='size-3.5' aria-hidden='true' />
                      Post update
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          </div>

          <aside className='space-y-6 lg:col-span-4'>
            <Card>
              <CardHeader>
                <CardTitle>Inspector</CardTitle>
                <CardDescription>Metadata & ownership</CardDescription>
              </CardHeader>
              <CardContent className='space-y-4 text-sm'>
                <div className='flex items-center justify-between gap-2 border-b pb-3'>
                  <span className='flex items-center gap-2 text-muted-foreground'>
                    <User className='size-4' aria-hidden='true' />
                    Assignee
                  </span>
                  <span className='flex items-center gap-2 font-medium'>
                    <Avatar className='size-6 border text-[10px]'>
                      <AvatarFallback>
                        {getDisplayNameInitials(task.assignee ?? 'Alice Chen')}
                      </AvatarFallback>
                    </Avatar>
                    {task.assignee ?? 'Alice Chen'}
                  </span>
                </div>

                <div className='flex items-center justify-between gap-2 border-b pb-3'>
                  <span className='text-muted-foreground'>Priority</span>
                  <span className='flex items-center gap-1.5 font-medium'>
                    {priorityMeta?.icon && (
                      <priorityMeta.icon
                        className='size-4 text-muted-foreground'
                        aria-hidden='true'
                      />
                    )}
                    {priorityMeta?.label ?? task.priority}
                  </span>
                </div>

                <div className='flex items-center justify-between gap-2 border-b pb-3'>
                  <span className='text-muted-foreground'>Category</span>
                  <span className='font-medium'>
                    {labelMeta?.label ?? task.label}
                  </span>
                </div>

                <div className='flex items-center justify-between gap-2 border-b pb-3'>
                  <span className='flex items-center gap-2 text-muted-foreground'>
                    <CalendarIcon className='size-4' aria-hidden='true' />
                    Created
                  </span>
                  <span className='tabular-nums'>
                    {task.createdAt
                      ? format(task.createdAt, 'MMM d, yyyy')
                      : 'Oct 1, 2026'}
                  </span>
                </div>

                <div className='flex items-center justify-between gap-2'>
                  <span className='flex items-center gap-2 text-muted-foreground'>
                    <CalendarIcon className='size-4' aria-hidden='true' />
                    Due date
                  </span>
                  <span className='font-medium tabular-nums'>
                    {task.dueDate
                      ? format(task.dueDate, 'MMM d, yyyy')
                      : 'Nov 1, 2026'}
                  </span>
                </div>
              </CardContent>
            </Card>
          </aside>
        </div>
      </Main>

      <TasksMutateDialog
        open={editOpen}
        onOpenChange={setEditOpen}
        currentRow={task}
        onSave={(data) => {
          updateTask(task.id, data)
        }}
      />

      <ConfirmDialog
        destructive
        agentConfirm={`Deletes task ${task.id} permanently`}
        open={Boolean(currentTask && deleteTarget)}
        onOpenChange={(open) => setDeleteTarget(open ? task : undefined)}
        handleConfirm={() => {
          deleteTask(task.id)
          toast.success(`Deleted ${task.id}`)
        }}
        onOpenChangeComplete={(open) => {
          if (open || currentTask) return
          void navigate({ to: '/tasks', search: true, replace: true })
        }}
        className='max-w-md'
        title={`Delete ${task.id}?`}
        desc={
          <>
            You are about to permanently remove <strong>{task.id}</strong> (
            {task.title}). This action cannot be undone.
          </>
        }
        confirmText='Delete forever'
      />
    </>
  )
}
