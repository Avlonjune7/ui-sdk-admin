import { ConfigDrawer } from '@/components/config-drawer'
import { ProfileDropdown } from '@/components/profile-dropdown'
import { Search } from '@/components/search'
import { ThemeSwitch } from '@/components/theme-switch'

type HeaderActionsProps = {
  searchClassName?: string
}

export function HeaderActions({
  searchClassName = 'me-auto',
}: HeaderActionsProps) {
  return (
    <>
      <Search className={searchClassName} />
      <ThemeSwitch />
      <ConfigDrawer />
      <ProfileDropdown />
    </>
  )
}
