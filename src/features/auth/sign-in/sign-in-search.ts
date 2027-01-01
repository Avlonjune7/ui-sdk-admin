import { z } from 'zod'

export const signInSearch = z.object({
  redirect: z.string().optional().catch(undefined),
})
