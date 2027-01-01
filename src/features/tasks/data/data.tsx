import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  Circle,
  CheckCircle,
  AlertCircle,
  Timer,
  HelpCircle,
  CircleOff,
} from 'lucide-react'

export const labels = [
  {
    value: 'bug',
    label: 'Bug',
  },
  {
    value: 'feature',
    label: 'Feature',
  },
  {
    value: 'documentation',
    label: 'Documentation',
  },
]

export const statuses = [
  {
    label: 'Backlog',
    value: 'backlog',
    variant: 'inactive',
    icon: HelpCircle,
  },
  {
    label: 'Todo',
    value: 'todo',
    variant: 'warning',
    icon: Circle,
  },
  {
    label: 'In Progress',
    value: 'in progress',
    variant: 'warning',
    icon: Timer,
  },
  {
    label: 'Done',
    value: 'done',
    variant: 'success',
    icon: CheckCircle,
  },
  {
    label: 'Canceled',
    value: 'canceled',
    variant: 'inactive',
    icon: CircleOff,
  },
] as const

export const priorities = [
  {
    label: 'Low',
    value: 'low' as const,
    icon: ArrowDown,
  },
  {
    label: 'Medium',
    value: 'medium' as const,
    icon: ArrowRight,
  },
  {
    label: 'High',
    value: 'high' as const,
    icon: ArrowUp,
  },
  {
    label: 'Critical',
    value: 'critical' as const,
    icon: AlertCircle,
  },
]
