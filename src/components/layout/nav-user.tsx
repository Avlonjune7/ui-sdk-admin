import { Link } from '@tanstack/react-router'
import {
  BadgeCheck,
  Bell,
  ChevronsUpDown,
  CreditCard,
  LogOut,
  Sparkles,
} from 'lucide-react'
import { useAuthStore } from '@/stores/auth-store'
import { getDisplayNameInitials } from '@/lib/utils'
import useDialogState from '@/hooks/use-dialog-state'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from '@/components/ui/sidebar'
import { SignOutDialog } from '@/components/sign-out-dialog'
import { type SidebarData } from './types'

type NavUserProps = {
  user: SidebarData['user']
}

export function NavUser({ user }: NavUserProps) {
  const { isMobile, setOpenMobile } = useSidebar()
  const closeMobileSidebar = () => setOpenMobile(false)
  const [open, setOpen] = useDialogState()
  const authUser = useAuthStore((s) => s.auth.user)
  const displayName = authUser?.email.split('@')[0] || user.name
  const displayEmail = authUser?.email || user.email
  const avatar = (
    <Avatar>
      {user.avatar && <AvatarImage src={user.avatar} alt={displayName} />}
      <AvatarFallback>{getDisplayNameInitials(displayName)}</AvatarFallback>
    </Avatar>
  )

  return (
    <>
      <SidebarMenu>
        <SidebarMenuItem>
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <SidebarMenuButton
                  size='lg'
                  className='data-open:bg-sidebar-accent data-open:text-sidebar-accent-foreground'
                />
              }
            >
              {avatar}
              <div className='grid flex-1 text-start text-sm leading-tight'>
                <span className='truncate font-semibold'>{displayName}</span>
                <span className='truncate text-xs'>{displayEmail}</span>
              </div>
              <ChevronsUpDown className='ms-auto size-4' />
            </DropdownMenuTrigger>
            <DropdownMenuContent
              className='w-(--anchor-width) min-w-56 rounded-lg'
              side={isMobile ? 'bottom' : 'end'}
              align='end'
              sideOffset={4}
            >
              <DropdownMenuGroup>
                <DropdownMenuLabel className='p-0 font-normal'>
                  <div className='flex items-center gap-2 px-1 py-1.5 text-start text-sm'>
                    {avatar}
                    <div className='grid flex-1 text-start text-sm leading-tight'>
                      <span className='truncate font-semibold'>
                        {displayName}
                      </span>
                      <span className='truncate text-xs'>{displayEmail}</span>
                    </div>
                  </div>
                </DropdownMenuLabel>
              </DropdownMenuGroup>
              <DropdownMenuSeparator />
              <DropdownMenuGroup>
                <DropdownMenuItem
                  render={
                    <Link to='/settings/billing' onClick={closeMobileSidebar} />
                  }
                >
                  <Sparkles />
                  Upgrade to Pro
                </DropdownMenuItem>
              </DropdownMenuGroup>
              <DropdownMenuSeparator />
              <DropdownMenuGroup>
                <DropdownMenuItem
                  render={
                    <Link to='/settings/account' onClick={closeMobileSidebar} />
                  }
                >
                  <BadgeCheck />
                  Account
                </DropdownMenuItem>
                <DropdownMenuItem
                  render={
                    <Link to='/settings/billing' onClick={closeMobileSidebar} />
                  }
                >
                  <CreditCard />
                  Billing
                </DropdownMenuItem>
                <DropdownMenuItem
                  render={
                    <Link
                      to='/settings/notifications'
                      onClick={closeMobileSidebar}
                    />
                  }
                >
                  <Bell />
                  Notifications
                </DropdownMenuItem>
              </DropdownMenuGroup>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                variant='destructive'
                onClick={() => setOpen(true)}
              >
                <LogOut />
                Sign out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </SidebarMenuItem>
      </SidebarMenu>

      <SignOutDialog open={!!open} onOpenChange={setOpen} />
    </>
  )
}
