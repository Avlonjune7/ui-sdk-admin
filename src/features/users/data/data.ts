import { Shield, UserCheck, Users, CreditCard } from 'lucide-react'

export const statuses = [
  {
    label: 'Active',
    value: 'active',
    className: 'bg-success-soft text-success-strong',
  },
  {
    label: 'Inactive',
    value: 'inactive',
    className: 'bg-inactive text-muted-foreground',
  },
  {
    label: 'Invited',
    value: 'invited',
    className: 'bg-warning-soft text-warning-strong',
  },
  {
    label: 'Suspended',
    value: 'suspended',
    className: 'bg-destructive-soft text-destructive-strong',
  },
] as const

export const callTypes = new Map(
  statuses.map(({ value, className }) => [value, className] as const)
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
