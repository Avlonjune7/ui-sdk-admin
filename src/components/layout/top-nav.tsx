import { Link } from '@tanstack/react-router'
import { Menu } from 'lucide-react'
import { useSessionUser } from '@/stores/auth-store'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { activeOptions, getVisibleLinks } from './nav-utils'
import { type NavLink } from './types'

type TopNavProps = React.HTMLAttributes<HTMLElement> & {
  links: NavLink[]
}

export function TopNav({ className, links, ...props }: TopNavProps) {
  const visibleLinks = getVisibleLinks(links, useSessionUser())
  return (
    <>
      <DropdownMenu modal={false}>
        <DropdownMenuTrigger
          render={
            <Button
              size='icon'
              variant='outline'
              className={cn('md:size-7 lg:hidden', className)}
            />
          }
        >
          <Menu />
          <span className='sr-only'>Toggle navigation menu</span>
        </DropdownMenuTrigger>
        <DropdownMenuContent side='bottom' align='start'>
          {visibleLinks.map(({ title, link }) => (
            <DropdownMenuItem
              key={title}
              render={
                <Link
                  {...link}
                  activeOptions={activeOptions}
                  inactiveProps={{ className: 'text-muted-foreground' }}
                />
              }
            >
              {title}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>

      <nav
        className={cn(
          'hidden items-center space-x-4 lg:flex lg:space-x-4 xl:space-x-6',
          className
        )}
        {...props}
      >
        {visibleLinks.map(({ title, link }) => (
          <Link
            key={title}
            {...link}
            activeOptions={activeOptions}
            inactiveProps={{ className: 'text-muted-foreground' }}
            className='text-sm font-medium transition-colors hover:text-primary'
          >
            {title}
          </Link>
        ))}
      </nav>
    </>
  )
}
