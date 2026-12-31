import { useNavigate } from '@tanstack/react-router'
import { ConfigDrawer } from '@/components/config-drawer'
import { NotificationBell } from '@/components/notification-bell'
import { ProfileDropdown } from '@/components/profile-dropdown'
import { Search } from '@/components/search'
import { ThemeSwitch } from '@/components/theme-switch'

type HeaderActionsProps = {
  searchClassName?: string
}

export function HeaderActions({
  searchClassName = 'me-auto',
}: HeaderActionsProps) {
  const navigate = useNavigate()

  return (
    <>
      <Search className={searchClassName} />
      <ThemeSwitch />
      <NotificationBell
        onSelectNotification={(item) => {
          void navigate({ to: item.href })
        }}
      />
      <ConfigDrawer />
      <ProfileDropdown />
    </>
  )
}
