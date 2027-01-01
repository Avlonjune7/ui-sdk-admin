import { useState } from 'react'
import {
  AlertTriangle,
  Bell,
  CheckCheck,
  CheckCircle2,
  KeyRound,
  ListTodo,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from '@/components/ui/popover'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { EmptyState } from '@/components/empty-state'
import { settingsLinks } from './layout/data/settings-links'
import { type NavTarget } from './layout/types'

type NotificationCategory = 'task' | 'quota' | 'security' | 'release'

type NotificationItem = {
  id: string
  title: string
  description: string
  timestamp: string
  category: NotificationCategory
  link: NavTarget
  unread: boolean
}

const DEFAULT_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'notif-task-1002',
    title: 'Task assigned to you',
    description:
      'TASK-1002 · Migrate bulk selection bar to native UI SDK Toolbar',
    timestamp: '12m ago',
    category: 'task',
    link: { to: '/tasks/$taskId', params: { taskId: 'TASK-1002' } },
    unread: true,
  },
  {
    id: 'notif-storage-quota',
    title: 'Artifact storage at 92%',
    description: '46.2 GB of 50 GB used in current billing cycle.',
    timestamp: '1h ago',
    category: 'quota',
    link: settingsLinks.billing.link,
    unread: true,
  },
  {
    id: 'notif-api-key',
    title: 'Production API key rotated',
    description: 'Key sk_live_••••9f2a was rotated by Alice Chen.',
    timestamp: '3h ago',
    category: 'security',
    link: settingsLinks.apiKeys.link,
    unread: true,
  },
  {
    id: 'notif-release',
    title: 'Monthly SLA report ready',
    description: '99.98% gateway uptime verified across all regions.',
    timestamp: '1d ago',
    category: 'release',
    link: { to: '/' },
    unread: false,
  },
]

const CATEGORY_ICON: Record<
  NotificationCategory,
  { icon: typeof Bell; className: string }
> = {
  task: {
    icon: ListTodo,
    className: 'bg-secondary text-foreground',
  },
  quota: {
    icon: AlertTriangle,
    className: 'bg-warning-soft text-warning-strong',
  },
  security: {
    icon: KeyRound,
    className: 'bg-destructive-soft text-destructive-strong',
  },
  release: {
    icon: CheckCircle2,
    className: 'bg-success-soft text-success-strong',
  },
}

type NotificationBellProps = {
  initialItems?: NotificationItem[]
  onSelectNotification?: (item: NotificationItem) => void
}

export function NotificationBell({
  initialItems = DEFAULT_NOTIFICATIONS,
  onSelectNotification,
}: NotificationBellProps) {
  const [open, setOpen] = useState(false)
  const [items, setItems] = useState<NotificationItem[]>(initialItems)

  const unreadItems = items.filter((item) => item.unread)
  const unreadCount = unreadItems.length

  const markAllAsRead = () => {
    setItems((prev) =>
      prev.map((item) => (item.unread ? { ...item, unread: false } : item))
    )
  }

  const handleItemClick = (target: NotificationItem) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === target.id ? { ...item, unread: false } : item
      )
    )
    setOpen(false)
    onSelectNotification?.({ ...target, unread: false })
  }

  const renderList = (list: NotificationItem[]) => {
    if (list.length === 0) {
      return (
        <EmptyState
          icon={<Bell />}
          title='All caught up'
          description='You have no unread notifications right now.'
          className='min-h-44 py-8'
        />
      )
    }

    return (
      <ScrollArea className='max-h-80'>
        <div className='flex flex-col gap-1 p-1.5'>
          {list.map((item) => {
            const meta = CATEGORY_ICON[item.category]
            const Icon = meta.icon
            return (
              <Button
                key={item.id}
                type='button'
                variant='ghost'
                onClick={() => handleItemClick(item)}
                className={cn(
                  'h-auto w-full items-start justify-start gap-3 rounded-lg px-2.5 py-2.5 text-start font-normal whitespace-normal',
                  item.unread && 'bg-muted/50'
                )}
              >
                <span
                  aria-hidden='true'
                  className={cn(
                    'mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full',
                    meta.className
                  )}
                >
                  <Icon className='size-4' />
                </span>
                <span className='flex min-w-0 flex-1 flex-col gap-0.5'>
                  <span className='flex items-center justify-between gap-2'>
                    <span className='truncate text-sm font-medium text-foreground'>
                      {item.title}
                    </span>
                    <span className='shrink-0 text-[11px] text-muted-foreground tabular-nums'>
                      {item.timestamp}
                    </span>
                  </span>
                  <span className='line-clamp-2 text-xs text-muted-foreground'>
                    {item.description}
                  </span>
                </span>
                {item.unread && (
                  <span
                    aria-label='Unread'
                    className='mt-1.5 size-2 shrink-0 rounded-full bg-link'
                  />
                )}
              </Button>
            )
          })}
        </div>
      </ScrollArea>
    )
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <Button
            variant='ghost'
            size='icon'
            aria-label='Open notifications'
            className='relative rounded-full'
          />
        }
      >
        <Bell className='size-[1.15rem]' aria-hidden='true' />
        {unreadCount > 0 && (
          <Badge
            variant='destructive'
            aria-hidden='true'
            className='pointer-events-none absolute -inset-e-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[10px] leading-none font-semibold tabular-nums'
          >
            {unreadCount}
          </Badge>
        )}
      </PopoverTrigger>
      <PopoverContent align='end' className='w-88 p-0 sm:w-96'>
        <PopoverHeader className='flex-row items-center justify-between border-b px-4 py-3'>
          <div className='space-y-0.5'>
            <PopoverTitle className='text-sm font-semibold'>
              Notifications
            </PopoverTitle>
            <PopoverDescription className='text-xs'>
              {unreadCount > 0
                ? `${unreadCount} unread updates`
                : 'No unread updates'}
            </PopoverDescription>
          </div>
          <Button
            type='button'
            variant='ghost'
            size='sm'
            disabled={unreadCount === 0}
            onClick={markAllAsRead}
            className='h-8 gap-1.5 px-2.5 text-xs'
          >
            <CheckCheck className='size-3.5' aria-hidden='true' />
            Mark all as read
          </Button>
        </PopoverHeader>

        <Tabs defaultValue='all' className='gap-0'>
          <div className='border-b px-4 py-2'>
            <TabsList
              aria-label='Filter notifications'
              className='grid h-8 w-full grid-cols-2'
            >
              <TabsTrigger value='all' className='text-xs'>
                All ({items.length})
              </TabsTrigger>
              <TabsTrigger value='unread' className='text-xs'>
                Unread ({unreadCount})
              </TabsTrigger>
            </TabsList>
          </div>
          <TabsContent value='all' className='mt-0'>
            {renderList(items)}
          </TabsContent>
          <TabsContent value='unread' className='mt-0'>
            {renderList(unreadItems)}
          </TabsContent>
        </Tabs>
      </PopoverContent>
    </Popover>
  )
}
