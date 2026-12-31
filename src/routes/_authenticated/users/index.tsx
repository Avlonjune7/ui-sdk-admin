import z from 'zod'
import { createFileRoute } from '@tanstack/react-router'
import { Users } from '@/features/users'
import { userRoleSchema, userStatusSchema } from '@/features/users/data/schema'

const usersSearchSchema = z.object({
  page: z.number().int().min(1).optional().catch(1),
  pageSize: z.number().int().min(1).max(100).optional().catch(10),
  // Facet filters
  status: z.array(userStatusSchema).optional().catch([]),
  role: z.array(userRoleSchema).optional().catch([]),
  // Per-column text filter (example for username)
  username: z.string().optional().catch(''),
  // Sorting state
  sortBy: z.string().optional().catch(undefined),
  sortOrder: z.enum(['asc', 'desc']).optional().catch(undefined),
})

export const Route = createFileRoute('/_authenticated/users/')({
  validateSearch: usersSearchSchema,
  component: Users,
})
