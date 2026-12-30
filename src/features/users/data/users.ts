import { roles } from './data'
import { type User, type UserStatus } from './schema'

const FIRST_NAMES = [
  'Alice',
  'Bob',
  'Clara',
  'David',
  'Elena',
  'Felix',
  'Grace',
  'Hollis',
  'Ines',
  'Julian',
  'Kofi',
  'Liam',
  'Maya',
  'Noah',
  'Olivia',
  'Priya',
  'Quinn',
] as const

const LAST_NAMES = [
  'Chen',
  'Vance',
  'Moreau',
  'Kim',
  'Rostova',
  'Morales',
  'Grant',
  'Mensah',
  'Takahashi',
  'Martin',
  'Nguyen',
  'Davis',
] as const

const STATUSES: readonly UserStatus[] = [
  'active',
  'inactive',
  'invited',
  'suspended',
]

const BASE_TIMESTAMP = Date.UTC(2026, 8, 15, 12, 0, 0)
const DAY_MS = 24 * 60 * 60 * 1000

export const users: User[] = Array.from({ length: 68 }, (_, index) => {
  const firstName = FIRST_NAMES[index % FIRST_NAMES.length]
  const lastName = LAST_NAMES[(index * 5 + 1) % LAST_NAMES.length]
  const seq = index + 1
  const username = `${firstName.toLowerCase()}_${lastName.toLowerCase()}${seq > 24 ? seq : ''}`
  const email = `${firstName.toLowerCase()}.${lastName.toLowerCase()}${seq > 24 ? seq : ''}@example.com`
  const phoneSuffix = String(1000 + index).padStart(4, '0')

  return {
    id: `00000000-0000-4000-8000-${String(seq).padStart(12, '0')}`,
    firstName,
    lastName,
    username,
    email,
    phoneNumber: `+1415555${phoneSuffix}`,
    status: STATUSES[(index * 3) % STATUSES.length],
    role: roles[(index * 3 + 1) % roles.length].value,
    createdAt: new Date(BASE_TIMESTAMP - (68 - index) * DAY_MS),
    updatedAt: new Date(BASE_TIMESTAMP - ((68 - index) % 10) * DAY_MS),
  }
})
