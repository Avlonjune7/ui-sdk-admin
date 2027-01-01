import { type ResolveParams } from '@tanstack/react-router'
import { type FileRoutesByTo } from '@/routeTree.gen'

type NavTarget = {
  [To in keyof FileRoutesByTo]: keyof ResolveParams<To> extends never
    ? { to: To; params?: never }
    : { to: To; params: ResolveParams<To> }
}[keyof FileRoutesByTo]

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
  link: NavTarget
  items?: never
}

type NavCollapsible = BaseNavItem & {
  items: NavLink[]
  link?: never
}

type NavItem = NavCollapsible | NavLink

type NavGroup = {
  title: string
  roles?: readonly string[]
  items: NavItem[]
}

type SidebarData = {
  brand: Brand
  navGroups: NavGroup[]
}

export type {
  NavTarget,
  SidebarData,
  NavGroup,
  NavItem,
  NavCollapsible,
  NavLink,
}
