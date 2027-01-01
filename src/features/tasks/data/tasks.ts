import { labels, priorities, statuses } from './data'

const TASK_TITLES = [
  'Normalize RFC 7807 error responses across gateway endpoints',
  'Migrate bulk selection bar to native UI SDK Toolbar primitive',
  'Audit dark mode semantic token inheritance in dashboard cards',
  'Enforce integer bounds on paginated URL query schemas',
  'Verify RTL logical border radii on conversation bubbles',
  'Replace legacy password field with UI SDK PasswordInput parts',
  'Wire session persistence so RBAC survives browser refresh',
  'Add human-confirmation attributes to destructive alert dialogs',
  'Eliminate faker bundle weight from production route chunks',
  'Verify top-bar theme switching follows the system preference',
  'Document Top Layer popover selector rules in engineering guide',
  'Validate internal redirect targets before post-login navigation',
  'Stabilize modal close cleanup using onOpenChangeComplete',
  'Scope row action menu accessible names by entity identifier',
  'Add empty-state reset actions to filtered app integration list',
  'Decouple shared DatePicker date bounds from birth-date form',
  'Optimize root router progress bar state subscription selector',
  'Verify WCAG 4.5:1 contrast across all four status badge pairs',
  'Consolidate keyboard shortcuts onto UI SDK layer-aware hook',
  'Expand headless Chromium coverage reporting to all modules',
] as const

const ASSIGNEES = [
  'Alice Chen',
  'Bob Vance',
  'Clara Oswald',
  'David Kim',
  'Elena Rostova',
  'Felix Morales',
  'Grace Hopper',
  'Hollis Grant',
] as const

const BASE_TIMESTAMP = Date.UTC(2026, 9, 1, 9, 0, 0)
const DAY_MS = 24 * 60 * 60 * 1000

export const tasks = Array.from({ length: 60 }, (_, index) => {
  const status = statuses[(index * 3 + 1) % statuses.length].value
  const label = labels[(index * 2) % labels.length].value
  const priority = priorities[(index * 5 + 2) % priorities.length].value
  const titleBase = TASK_TITLES[index % TASK_TITLES.length]
  const suffix =
    index >= TASK_TITLES.length
      ? ` (Batch ${Math.floor(index / TASK_TITLES.length) + 1})`
      : ''

  return {
    id: `TASK-${1001 + index}`,
    title: `${titleBase}${suffix}`,
    status,
    label,
    priority,
    createdAt: new Date(BASE_TIMESTAMP - (60 - index) * DAY_MS),
    updatedAt: new Date(BASE_TIMESTAMP - ((60 - index) % 14) * DAY_MS),
    assignee: ASSIGNEES[index % ASSIGNEES.length],
    description: `${titleBase}. Tracked under engineering sprint backlog.`,
    dueDate: new Date(BASE_TIMESTAMP + ((index % 30) + 1) * DAY_MS),
  }
})
