import { z } from 'zod'
import { roles, statuses } from './data'

export const userStatusSchema = z.enum(statuses.map(({ value }) => value))
export const userRoleSchema = z.enum(roles.map(({ value }) => value))

export const userSchema = z.object({
  id: z.string(),
  firstName: z.string(),
  lastName: z.string(),
  username: z.string(),
  email: z.string(),
  phoneNumber: z.string(),
  status: userStatusSchema,
  role: userRoleSchema,
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
})
export type User = z.infer<typeof userSchema>
