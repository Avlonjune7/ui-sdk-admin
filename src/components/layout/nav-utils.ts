import { useMatchRoute } from '@tanstack/react-router'
import { type AuthUser, hasRole } from '@/stores/auth-store'
import { type NavGroup, type NavItem, type NavLink } from './types'

export const activeOptions = { exact: true, includeSearch: false }

export function useIsNavActive() {
  const matchRoute = useMatchRoute()
  return (item: NavItem): boolean => {
    const matches = ({ link }: NavLink) =>
      !!matchRoute({ ...link, includeSearch: false })
    return item.items ? item.items.some(matches) : matches(item)
  }
}

export function getVisibleLinks<T extends NavLink>(
  items: T[],
  user: AuthUser | null
) {
  return items.filter((item) => hasRole(user, item.roles))
}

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
    const subItems = getVisibleLinks(item.items, user)
    if (subItems.length > 0) {
      result.push({ ...item, items: subItems })
    }
  }
  return result
}
