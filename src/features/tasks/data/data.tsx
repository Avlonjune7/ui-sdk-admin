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
    variant: 'neutral',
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
    variant: 'info',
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
    variant: 'neutral',
    icon: CircleOff,
  },
] as const

export const priorities = [
  {
    label: 'Low',
    value: 'low' as const,
    icon: ArrowDown,
    className: 'text-muted-foreground',
  },
  {
    label: 'Medium',
    value: 'medium' as const,
    icon: ArrowRight,
    className: 'text-foreground',
  },
  {
    label: 'High',
    value: 'high' as const,
    icon: ArrowUp,
    className: 'text-warning-strong',
  },
  {
    label: 'Critical',
    value: 'critical' as const,
    icon: AlertCircle,
    className: 'font-medium text-destructive-strong',
  },
]
