import {
  CreditCard,
  KeyRound,
  Monitor,
  Bell,
  Wrench,
  UserCog,
} from 'lucide-react'
import { type NavLink } from '../types'

export const settingsLinks = {
  profile: { title: 'Profile', link: { to: '/settings' }, icon: UserCog },
  account: {
    title: 'Account',
    link: { to: '/settings/account' },
    icon: Wrench,
  },
  notifications: {
    title: 'Notifications',
    link: { to: '/settings/notifications' },
    icon: Bell,
  },
  display: {
    title: 'Display',
    link: { to: '/settings/display' },
    icon: Monitor,
  },
  billing: {
    title: 'Billing',
    link: { to: '/settings/billing' },
    icon: CreditCard,
  },
  apiKeys: {
    title: 'API Keys',
    link: { to: '/settings/api-keys' },
    icon: KeyRound,
  },
} satisfies Record<string, NavLink>
