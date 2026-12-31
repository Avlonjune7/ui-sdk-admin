import { createFileRoute } from '@tanstack/react-router'
import { TaskDetail } from '@/features/tasks/detail/task-detail'

function TaskDetailRouteComponent() {
  const { taskId } = Route.useParams()
  return <TaskDetail taskId={taskId} />
}

export const Route = createFileRoute('/_authenticated/tasks/$taskId')({
  component: TaskDetailRouteComponent,
})
