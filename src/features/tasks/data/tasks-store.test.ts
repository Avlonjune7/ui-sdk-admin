import { afterEach, expect, it } from 'vitest'
import { useTasksStore } from './tasks-store'

afterEach(() => useTasksStore.getState().resetTasks())

it('never reuses a deleted task identity or its notes and checklist', () => {
  const { createTask, deleteTask, addActivityNote, toggleSubtask } =
    useTasksStore.getState()
  const fields = {
    title: 'Review',
    label: 'bug',
    priority: 'low',
    status: 'todo',
  }
  const first = createTask(fields)
  addActivityNote(first.id, 'Private to the first task')
  toggleSubtask(first.id, `${first.id}-sub-2`)
  expect(useTasksStore.getState().subtasks[first.id][1].done).toBe(true)
  expect(
    useTasksStore.getState().activities[first.id].at(-1)?.description
  ).toBe('Private to the first task')

  deleteTask(first.id)
  const second = createTask(fields)
  const { activities, subtasks, tasks } = useTasksStore.getState()
  expect(second.id).not.toBe(first.id)
  expect(tasks.some((task) => task.id === first.id)).toBe(false)
  expect(activities[first.id]).toBeUndefined()
  expect(subtasks[first.id]).toBeUndefined()
})
