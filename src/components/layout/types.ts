import { type LinkProps } from '@tanstack/react-router'

type User = {
  name: string
  email: string
  avatar?: string
}

type Brand = {
  name: string
  logo: React.ElementType
  subtitle: string
}

type BaseNavItem = {
  title: string
  badge?: string
  icon?: React.ElementType
  roles?: readonly string[]
}

type NavLink = BaseNavItem & {
  url: LinkProps['to'] | (string & {})
  items?: never
}

type NavCollapsible = BaseNavItem & {
  items: (BaseNavItem & { url: LinkProps['to'] | (string & {}) })[]
  url?: never
}

type NavItem = NavCollapsible | NavLink

type NavGroup = {
  title: string
  roles?: readonly string[]
  items: NavItem[]
}

type SidebarData = {
  user: User
  brand: Brand
  navGroups: NavGroup[]
}

export type { SidebarData, NavGroup, NavItem, NavCollapsible, NavLink }
