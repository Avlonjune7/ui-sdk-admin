import { useState } from 'react'
import { Link } from '@tanstack/react-router'
import { useSessionUser } from '@/stores/auth-store'
import { getDisplayNameInitials } from '@/lib/utils'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { settingsLinks } from '@/components/layout/data/settings-links'
import { SignOutDialog } from '@/components/sign-out-dialog'
import { getVisibleLinks, activeOptions } from './layout/nav-utils'

const { profile, account, notifications, billing, apiKeys } = settingsLinks
const shortcuts = [profile, account, notifications, billing, apiKeys]

export function ProfileDropdown() {
  const [open, setOpen] = useState(false)
  const authUser = useSessionUser()
  const displayName = authUser?.email.split('@')[0] || 'satnaing'
  const displayEmail = authUser?.email || 'satnaingdev@gmail.com'
  const initials = getDisplayNameInitials(displayName)

  return (
    <>
      <DropdownMenu modal={false}>
        <DropdownMenuTrigger
          render={
            <Button
              variant='ghost'
              aria-label='Open user menu'
              size='icon'
              className='rounded-full'
            />
          }
        >
          <Avatar className='rounded-full'>
            <AvatarFallback>{initials}</AvatarFallback>
          </Avatar>
        </DropdownMenuTrigger>
        <DropdownMenuContent className='w-56' align='end' keepMounted>
          <DropdownMenuGroup>
            <DropdownMenuLabel className='font-normal'>
              <div className='flex flex-col gap-1.5'>
                <p className='truncate text-sm leading-none font-medium'>
                  {displayName}
                </p>
                <p className='truncate text-xs leading-none text-muted-foreground'>
                  {displayEmail}
                </p>
              </div>
            </DropdownMenuLabel>
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuGroup>
            {getVisibleLinks(shortcuts, authUser).map(({ title, link }) => (
              <DropdownMenuItem
                key={link.to}
                render={<Link {...link} activeOptions={activeOptions} />}
              >
                {title}
              </DropdownMenuItem>
            ))}
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuItem variant='destructive' onClick={() => setOpen(true)}>
            Sign out
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <SignOutDialog open={open} onOpenChange={setOpen} />
    </>
  )
}
