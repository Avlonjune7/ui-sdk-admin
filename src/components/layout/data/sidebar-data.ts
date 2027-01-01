import {
  Construction,
  LayoutDashboard,
  Bug,
  ListTodo,
  FileX,
  HelpCircle,
  Lock,
  Package,
  ServerOff,
  Settings,
  UserX,
  Users,
  MessagesSquare,
  ShieldCheck,
  Command,
} from 'lucide-react'
import { type SidebarData } from '../types'
import { settingsLinks } from './settings-links'

export const sidebarData: SidebarData = {
  brand: {
    name: 'UI SDK Admin',
    logo: Command,
    subtitle: 'Vite + UI SDK',
  },
  navGroups: [
    {
      title: 'General',
      items: [
        {
          title: 'Dashboard',
          link: { to: '/' },
          icon: LayoutDashboard,
        },
        {
          title: 'Tasks',
          link: { to: '/tasks' },
          icon: ListTodo,
        },
        {
          title: 'Apps',
          link: { to: '/apps' },
          icon: Package,
        },
        {
          title: 'Chats',
          link: { to: '/chats' },
          badge: '3',
          icon: MessagesSquare,
        },
        {
          title: 'Users',
          link: { to: '/users' },
          icon: Users,
        },
      ],
    },
    {
      title: 'Pages',
      items: [
        {
          title: 'Auth',
          icon: ShieldCheck,
          items: [
            {
              title: 'Sign In',
              link: { to: '/sign-in' },
            },
            {
              title: 'Sign In (2 Col)',
              link: { to: '/sign-in-2' },
            },
            {
              title: 'Sign Up',
              link: { to: '/sign-up' },
            },
            {
              title: 'Forgot Password',
              link: { to: '/forgot-password' },
            },
            {
              title: 'OTP',
              link: { to: '/otp' },
            },
          ],
        },
        {
          title: 'Errors',
          icon: Bug,
          items: [
            {
              title: 'Unauthorized',
              link: { to: '/errors/$error', params: { error: 'unauthorized' } },
              icon: Lock,
            },
            {
              title: 'Forbidden',
              link: { to: '/errors/$error', params: { error: 'forbidden' } },
              icon: UserX,
            },
            {
              title: 'Not Found',
              link: { to: '/errors/$error', params: { error: 'not-found' } },
              icon: FileX,
            },
            {
              title: 'Internal Server Error',
              link: {
                to: '/errors/$error',
                params: { error: 'internal-server-error' },
              },
              icon: ServerOff,
            },
            {
              title: 'Maintenance Error',
              link: {
                to: '/errors/$error',
                params: { error: 'maintenance-error' },
              },
              icon: Construction,
            },
          ],
        },
      ],
    },
    {
      title: 'Other',
      items: [
        {
          title: 'Settings',
          icon: Settings,
          items: Object.values(settingsLinks),
        },
        {
          title: 'Help Center',
          link: { to: '/help-center' },
          icon: HelpCircle,
        },
      ],
    },
  ],
}
