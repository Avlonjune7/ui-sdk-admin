import { Route } from '@/routes/_authenticated/users'
import { expect, it } from 'vitest'
import { userSchema } from './schema'
import { users } from './users'

function parseSearch(search: Record<string, unknown>) {
  const schema = Route.options.validateSearch
  if (!schema || !('parse' in schema))
    throw new Error('Missing users search schema')
  return schema.parse(search)
}

it('accepts all demo users and their status and role filters', () => {
  const filters = {
    status: ['active', 'inactive', 'invited', 'suspended'],
    role: ['superadmin', 'admin', 'manager', 'cashier'],
  }
  expect(userSchema.array().parse(users)).toEqual(users)
  expect(parseSearch(filters)).toEqual(filters)
})

it('clears only the invalid facet and leaves missing filters unset', () => {
  expect(parseSearch({})).toEqual({})
  expect(
    parseSearch({ status: ['active', 'unknown'], role: ['admin'] })
  ).toEqual({
    status: [],
    role: ['admin'],
  })
  expect(parseSearch({ role: ['admin', 'unknown'] })).toEqual({ role: [] })
})
