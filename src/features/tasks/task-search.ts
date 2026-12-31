import z from 'zod'
import { getRouteApi } from '@tanstack/react-router'
import { useTableUrlState } from '@/hooks/use-table-url-state'
import { priorities, statuses } from './data/data'

// Detail links carry the list search so a reload preserves the return view.
export const taskSearchSchema = z.object({
  view: z.enum(['table', 'board']).optional().catch(undefined),
  page: z.number().int().min(1).optional().catch(1),
  pageSize: z.number().int().min(1).max(100).optional().catch(10),
  status: z
    .array(z.enum(statuses.map((status) => status.value)))
    .optional()
    .catch([]),
  priority: z
    .array(z.enum(priorities.map((priority) => priority.value)))
    .optional()
    .catch([]),
  filter: z.string().optional().catch(''),
  sortBy: z.string().optional().catch(undefined),
  sortOrder: z.enum(['asc', 'desc']).optional().catch(undefined),
})

const route = getRouteApi('/_authenticated/tasks/')

export function useTasksUrlState() {
  const search = route.useSearch()
  const state = useTableUrlState({
    search,
    navigate: route.useNavigate(),
    columnFilters: [
      { columnId: 'status', searchKey: 'status', type: 'array' },
      { columnId: 'priority', searchKey: 'priority', type: 'array' },
    ],
  })
  return { ...state, search }
}
