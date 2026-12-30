import React from 'react'
import { useNavigate } from '@tanstack/react-router'
import { ArrowRight, ChevronRight, Laptop, Moon, Sun } from 'lucide-react'
import { hasRole, useAuthStore } from '@/stores/auth-store'
import { useSearch } from '@/context/search-provider'
import { useTheme } from '@/context/theme-provider'
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from '@/components/ui/command'
import { sidebarData } from './layout/data/sidebar-data'
import { filterNavItemsByRole } from './layout/nav-utils'
import { ScrollArea } from './ui/scroll-area'

export function CommandMenu() {
  const navigate = useNavigate()
  const { setTheme } = useTheme()
  const { open, setOpen } = useSearch()
  const user = useAuthStore((s) => s.auth.user)

  const runCommand = React.useCallback(
    (command: () => unknown) => {
      setOpen(false)
      command()
    },
    [setOpen]
  )

  return (
    <CommandDialog open={open} onOpenChange={setOpen}>
      <CommandInput placeholder='Type a command or search...' />
      <ScrollArea type='hover' className='h-72 pe-1'>
        <CommandEmpty>No results found.</CommandEmpty>
        <CommandList className='max-h-none overflow-visible'>
          {sidebarData.navGroups.map((group) => {
            if (!hasRole(user, group.roles)) return null
            const visibleItems = filterNavItemsByRole(group.items, user)
            if (visibleItems.length === 0) return null

            return (
              <CommandGroup key={group.title} heading={group.title}>
                {visibleItems.map((navItem) => {
                  if (navItem.url)
                    return (
                      <CommandItem
                        key={navItem.url}
                        value={navItem.title}
                        onSelect={() => {
                          runCommand(() => navigate({ to: navItem.url }))
                        }}
                      >
                        <div className='flex size-4 items-center justify-center'>
                          <ArrowRight className='size-2 text-muted-foreground/80 rtl:rotate-180' />
                        </div>
                        {navItem.title}
                      </CommandItem>
                    )

                  return navItem.items?.map((subItem) => (
                    <CommandItem
                      key={`${navItem.title}-${subItem.url}`}
                      value={`${navItem.title}-${subItem.url}`}
                      onSelect={() => {
                        runCommand(() => navigate({ to: subItem.url }))
                      }}
                    >
                      <div className='flex size-4 items-center justify-center'>
                        <ArrowRight className='size-2 text-muted-foreground/80 rtl:rotate-180' />
                      </div>
                      {navItem.title}{' '}
                      <ChevronRight className='rtl:rotate-180' />{' '}
                      {subItem.title}
                    </CommandItem>
                  ))
                })}
              </CommandGroup>
            )
          })}
          <CommandSeparator />
          <CommandGroup heading='Theme'>
            <CommandItem
              value='light'
              label='Light'
              onSelect={() => runCommand(() => setTheme('light'))}
            >
              <Sun /> <span>Light</span>
            </CommandItem>
            <CommandItem
              value='dark'
              label='Dark'
              onSelect={() => runCommand(() => setTheme('dark'))}
            >
              <Moon className='scale-90' />
              <span>Dark</span>
            </CommandItem>
            <CommandItem
              value='system'
              label='System'
              onSelect={() => runCommand(() => setTheme('system'))}
            >
              <Laptop />
              <span>System</span>
            </CommandItem>
          </CommandGroup>
        </CommandList>
      </ScrollArea>
    </CommandDialog>
  )
}
