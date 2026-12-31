import { createFileRoute } from '@tanstack/react-router'
import { Tasks } from '@/features/tasks'
import { taskSearchSchema } from '@/features/tasks/task-search'

export const Route = createFileRoute('/_authenticated/tasks/')({
  validateSearch: taskSearchSchema,
  component: Tasks,
})
