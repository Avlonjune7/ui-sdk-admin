import { createFileRoute } from '@tanstack/react-router'
import { TaskDetail } from '@/features/tasks/detail/task-detail'
import { taskSearchSchema } from '@/features/tasks/task-search'

export const Route = createFileRoute('/_authenticated/tasks/$taskId')({
  validateSearch: taskSearchSchema,
  component: TaskDetail,
})
