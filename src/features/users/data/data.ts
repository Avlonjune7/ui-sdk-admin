import { Shield, UserCheck, Users, CreditCard } from 'lucide-react'

export const statuses = [
  { label: 'Active', value: 'active', variant: 'success' },
  { label: 'Inactive', value: 'inactive', variant: 'inactive' },
  { label: 'Invited', value: 'invited', variant: 'warning' },
  { label: 'Suspended', value: 'suspended', variant: 'destructive-soft' },
] as const

export const statusVariants = new Map(
  statuses.map(({ value, variant }) => [value, variant] as const)
)

export const roles = [
  {
    label: 'Superadmin',
    value: 'superadmin',
    icon: Shield,
  },
  {
    label: 'Admin',
    value: 'admin',
    icon: UserCheck,
  },
  {
    label: 'Manager',
    value: 'manager',
    icon: Users,
  },
  {
    label: 'Cashier',
    value: 'cashier',
    icon: CreditCard,
  },
] as const

export const roleItems = roles.map(({ label, value }) => ({ label, value }))
