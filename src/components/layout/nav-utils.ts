import { type AuthUser, hasRole } from '@/stores/auth-store'
import { type NavGroup, type NavItem } from './types'

export function getVisibleNavItems(
  { roles, items }: NavGroup,
  user: AuthUser | null
): NavItem[] {
  if (!hasRole(user, roles)) return []

  const result: NavItem[] = []
  for (const item of items) {
    if (!hasRole(user, item.roles)) continue
    if (!item.items) {
      result.push(item)
      continue
    }
    const subItems = item.items.filter((sub) => hasRole(user, sub.roles))
    if (subItems.length > 0) {
      result.push({ ...item, items: subItems })
    }
  }
  return result
}
