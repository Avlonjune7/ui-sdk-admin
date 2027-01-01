import { type ComponentProps } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { NotificationBell } from '@/components/notification-bell'
import { ProfileDropdown } from '@/components/profile-dropdown'
import { Search } from '@/components/search'
import { ThemeSwitch } from '@/components/theme-switch'
import { Header } from './header'
import { TopNav } from './top-nav'
import { type NavLink } from './types'

type AppHeaderProps = Omit<ComponentProps<typeof Header>, 'children'> & {
  links?: NavLink[]
}

export function AppHeader({ links, ...props }: AppHeaderProps) {
  const navigate = useNavigate()

  return (
    <Header {...props}>
      {links && <TopNav links={links} className='me-auto' />}
      <Search className={links ? '' : 'me-auto'} />
      <ThemeSwitch />
      <NotificationBell
        onSelectNotification={(item) => {
          void navigate(item.link)
        }}
      />
      <ProfileDropdown />
    </Header>
  )
}
