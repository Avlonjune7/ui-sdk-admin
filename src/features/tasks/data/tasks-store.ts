import { create } from 'zustand'
import { type TimelineStatus } from '@/components/ui/timeline'
import { type Task } from './schema'
import { tasks as initialTasks } from './tasks'

type TaskActivity = {
  id: string
  title: string
  description: string
  timestamp: string
  dateTime: string
  status: TimelineStatus
}

type TaskSubtask = {
  id: string
  title: string
  done: boolean
}

type CreateTaskInput = {
  title: string
  status: string
  label: string
  priority: string
  assignee?: string
  description?: string
}

type TasksStoreState = {
  tasks: Task[]
  nextTaskNumber: number
  activities: Record<string, TaskActivity[]>
  subtasks: Record<string, TaskSubtask[]>
  createTask: (input: CreateTaskInput) => Task
  updateTask: (id: string, patch: Partial<Omit<Task, 'id'>>) => void
  deleteTask: (id: string) => void
  toggleSubtask: (taskId: string, subtaskId: string) => void
  addActivityNote: (taskId: string, note: string, author?: string) => void
  resetTasks: () => void
}

function buildDefaultSubtasks(task: Task): TaskSubtask[] {
  const isCompleted = task.status === 'done'
  const isActive = task.status === 'in progress' || isCompleted
  return [
    {
      id: `${task.id}-sub-1`,
      title: 'Confirm acceptance criteria and edge cases',
      done: true,
    },
    {
      id: `${task.id}-sub-2`,
      title: 'Implement UI SDK primitive wiring and RTL styles',
      done: isActive,
    },
    {
      id: `${task.id}-sub-3`,
      title: 'Add Playwright browser and createAgent verification',
      done: isCompleted,
    },
  ]
}

function buildDefaultActivities(task: Task): TaskActivity[] {
  const assignee = task.assignee ?? 'Alice Chen'
  return [
    {
      id: `${task.id}-act-1`,
      title: 'Created in sprint backlog',
      description: `Initialized as ${task.priority} priority (${task.label}).`,
      timestamp: 'Oct 01, 09:00',
      dateTime: '2026-10-01T09:00',
      status: 'complete',
    },
    {
      id: `${task.id}-act-2`,
      title: `Assigned to ${assignee}`,
      description: `${assignee} took ownership for current milestone.`,
      timestamp: 'Oct 04, 14:20',
      dateTime: '2026-10-04T14:20',
      status: task.status === 'backlog' ? 'current' : 'complete',
    },
    {
      id: `${task.id}-act-3`,
      title:
        task.status === 'done'
          ? 'Verification passed & merged'
          : `Current status: ${task.status}`,
      description:
        task.status === 'done'
          ? 'All automated browser checks passed with exit code 0.'
          : 'Tracking active engineering updates and review notes.',
      timestamp: 'Oct 18, 16:45',
      dateTime: '2026-10-18T16:45',
      status: task.status === 'done' ? 'complete' : 'current',
    },
  ]
}

const initialData = {
  tasks: initialTasks,
  nextTaskNumber:
    Math.max(
      0,
      ...initialTasks.map(({ id }) => Number(id.slice('TASK-'.length)))
    ) + 1,
  activities: {},
  subtasks: {},
}

export const useTasksStore = create<TasksStoreState>()((set, get) => ({
  ...initialData,
  createTask: (input) => {
    const { nextTaskNumber } = get()
    const now = new Date()
    const created: Task = {
      id: `TASK-${nextTaskNumber}`,
      title: input.title,
      status: input.status,
      label: input.label,
      priority: input.priority,
      assignee: input.assignee ?? 'Alice Chen',
      description:
        input.description ??
        `${input.title}. Tracked under engineering sprint backlog.`,
      createdAt: now,
      updatedAt: now,
      dueDate: new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000),
    }
    set((state) => ({
      tasks: [created, ...state.tasks],
      nextTaskNumber: nextTaskNumber + 1,
    }))
    return created
  },
  updateTask: (id, patch) =>
    set((state) => {
      const prevTask = state.tasks.find((t) => t.id === id)
      const nextTasks = state.tasks.map((task) =>
        task.id === id ? { ...task, ...patch, id, updatedAt: new Date() } : task
      )
      if (!prevTask || !patch.status || patch.status === prevTask.status) {
        return { tasks: nextTasks }
      }
      const existingActivities =
        state.activities[id] ?? buildDefaultActivities(prevTask)
      const updatedActivities: TaskActivity[] = [
        ...existingActivities.map((item) => ({
          ...item,
          status: 'complete' as const,
        })),
        {
          id: `${id}-act-${existingActivities.length + 1}`,
          title: `Moved status to ${patch.status}`,
          description: `Transitioned from ${prevTask.status} to ${patch.status}.`,
          timestamp: 'Just now',
          dateTime: new Date().toISOString(),
          status: patch.status === 'done' ? 'complete' : 'current',
        },
      ]
      return {
        tasks: nextTasks,
        activities: { ...state.activities, [id]: updatedActivities },
      }
    }),
  deleteTask: (id) =>
    set((state) => {
      const { [id]: _activities, ...activities } = state.activities
      const { [id]: _subtasks, ...subtasks } = state.subtasks
      return {
        tasks: state.tasks.filter((task) => task.id !== id),
        activities,
        subtasks,
      }
    }),
  toggleSubtask: (taskId, subtaskId) =>
    set((state) => {
      const task = state.tasks.find((item) => item.id === taskId)
      if (!task) return state
      const current = state.subtasks[taskId] ?? buildDefaultSubtasks(task)
      const next = current.map((sub) =>
        sub.id === subtaskId ? { ...sub, done: !sub.done } : sub
      )
      return {
        subtasks: { ...state.subtasks, [taskId]: next },
      }
    }),
  addActivityNote: (taskId, note, author = 'satnaing') =>
    set((state) => {
      const task = state.tasks.find((item) => item.id === taskId)
      if (!task) return state
      const current = state.activities[taskId] ?? buildDefaultActivities(task)
      const next: TaskActivity[] = [
        ...current.map((item) => ({ ...item, status: 'complete' as const })),
        {
          id: `${taskId}-note-${current.length + 1}`,
          title: `Note from ${author}`,
          description: note,
          timestamp: 'Just now',
          dateTime: new Date().toISOString(),
          status: 'current',
        },
      ]
      return {
        activities: { ...state.activities, [taskId]: next },
      }
    }),
  resetTasks: () => set(initialData),
}))

export function getTaskSubtasks(
  task: Task,
  map: Record<string, TaskSubtask[]>
): TaskSubtask[] {
  return map[task.id] ?? buildDefaultSubtasks(task)
}

export function getTaskActivities(
  task: Task,
  map: Record<string, TaskActivity[]>
): TaskActivity[] {
  return map[task.id] ?? buildDefaultActivities(task)
}
