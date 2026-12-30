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
    value: 'backlog' as const,
    className: 'border-transparent bg-inactive text-muted-foreground',
    icon: HelpCircle,
  },
  {
    label: 'Todo',
    value: 'todo' as const,
    className: 'border-transparent bg-warning-soft text-warning-strong',
    icon: Circle,
  },
  {
    label: 'In Progress',
    value: 'in progress' as const,
    className: 'border-transparent bg-warning-soft text-warning-strong',
    icon: Timer,
  },
  {
    label: 'Done',
    value: 'done' as const,
    className: 'border-transparent bg-success-soft text-success-strong',
    icon: CheckCircle,
  },
  {
    label: 'Canceled',
    value: 'canceled' as const,
    className: 'border-transparent bg-inactive text-muted-foreground',
    icon: CircleOff,
  },
]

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
