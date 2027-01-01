import { useNavigate, Link } from '@tanstack/react-router'
import { useSessionUser } from '@/stores/auth-store'
import { cn } from '@/lib/utils'
import { buttonVariants } from '@/components/ui/button'
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { settingsLinks } from '@/components/layout/data/settings-links'
import {
  activeOptions,
  getVisibleLinks,
  useIsNavActive,
} from '@/components/layout/nav-utils'

export function SidebarNav() {
  const items = getVisibleLinks(Object.values(settingsLinks), useSessionUser())
  const navigate = useNavigate()
  const isActive = useIsNavActive()
  const selectedItem = items.find(isActive)

  return (
    <>
      <div className='p-1 md:hidden'>
        <Select
          items={items.map((item) => ({
            label: item.title,
            value: item.link.to,
          }))}
          placeholder='Select section'
          value={selectedItem?.link.to ?? null}
          onValueChange={(v) => {
            const section = items.find((item) => item.link.to === v)
            if (section) void navigate(section.link)
          }}
        >
          <SelectTrigger className='h-12 sm:w-48' aria-label='Settings section'>
            <SelectValue>
              {(state) => (
                <>
                  {selectedItem ? (
                    <span className='scale-110' aria-hidden='true'>
                      <selectedItem.icon size={18} />
                    </span>
                  ) : null}
                  <span>{state.label}</span>
                </>
              )}
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              {items.map((item) => (
                <SelectItem key={item.link.to} value={item.link.to}>
                  <div className='flex gap-x-4 px-2 py-1'>
                    <span className='scale-125'>
                      <item.icon size={18} />
                    </span>
                    <span className='text-md'>{item.title}</span>
                  </div>
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      </div>

      <ScrollArea
        type='always'
        className='hidden w-full min-w-40 bg-background px-1 py-2 md:block'
      >
        <nav className='flex space-x-2 py-1 lg:flex-col lg:space-y-1 lg:space-x-0'>
          {items.map((item) => (
            <Link
              key={item.link.to}
              {...item.link}
              activeOptions={activeOptions}
              className={cn(
                buttonVariants({ variant: 'ghost' }),
                selectedItem === item
                  ? 'bg-muted hover:bg-accent'
                  : 'hover:bg-accent hover:underline',
                'justify-start'
              )}
            >
              <span className='me-2'>
                <item.icon size={18} />
              </span>
              {item.title}
            </Link>
          ))}
        </nav>
        <ScrollBar orientation='horizontal' />
      </ScrollArea>
    </>
  )
}
