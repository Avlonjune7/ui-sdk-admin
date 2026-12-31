import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from '@/components/ui/hover-card'
import { RECENT_SALES } from '../data/dashboard-data'

export function RecentSales() {
  return (
    <div className='space-y-6'>
      {RECENT_SALES.map((sale) => (
        <div key={sale.id} className='flex items-center gap-4'>
          <Avatar className='size-9 border'>
            <AvatarFallback>{sale.initials}</AvatarFallback>
          </Avatar>
          <div className='flex min-w-0 flex-1 flex-wrap items-center justify-between gap-2'>
            <div className='min-w-0 space-y-1'>
              <HoverCard delay={250} closeDelay={120}>
                <HoverCardTrigger
                  href='/users'
                  className='inline-block truncate text-sm leading-none font-medium hover:underline'
                >
                  {sale.name}
                </HoverCardTrigger>
                <HoverCardContent className='w-68'>
                  <div className='flex items-start justify-between gap-2'>
                    <div className='space-y-0.5'>
                      <p className='text-sm font-semibold'>{sale.name}</p>
                      <p className='text-xs text-muted-foreground'>
                        {sale.email}
                      </p>
                    </div>
                    <Badge variant='secondary'>{sale.tier}</Badge>
                  </div>
                  <div className='mt-3 flex items-center justify-between border-t pt-2 text-xs text-muted-foreground tabular-nums'>
                    <span>{sale.ordersCount} lifetime orders</span>
                    <span>Active {sale.lastActive}</span>
                  </div>
                </HoverCardContent>
              </HoverCard>
              <p className='truncate text-xs text-muted-foreground'>
                {sale.email}
              </p>
            </div>
            <div className='font-medium tabular-nums'>{sale.amount}</div>
          </div>
        </div>
      ))}
    </div>
  )
}
