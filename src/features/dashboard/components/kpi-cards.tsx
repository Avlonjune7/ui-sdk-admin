import {
  Activity,
  CreditCard,
  DollarSign,
  RotateCcw,
  TrendingDown,
  TrendingUp,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { type DashboardKpi } from '../data/dashboard-data'

const KPI_ICONS: Record<string, typeof DollarSign> = {
  revenue: DollarSign,
  subscriptions: CreditCard,
  orders: Activity,
  refunds: RotateCcw,
}

export function KpiCards({ items }: { items: DashboardKpi[] }) {
  return (
    <div className='grid gap-4 sm:grid-cols-2 lg:grid-cols-4'>
      {items.map((kpi) => {
        const Icon = KPI_ICONS[kpi.id] ?? Activity
        const TrendIcon = kpi.direction === 'up' ? TrendingUp : TrendingDown

        return (
          <Card key={kpi.id}>
            <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
              <CardTitle className='text-sm font-medium'>{kpi.title}</CardTitle>
              <Icon
                className='size-4 text-muted-foreground'
                aria-hidden='true'
              />
            </CardHeader>
            <CardContent className='space-y-2'>
              <div className='flex items-baseline justify-between gap-2'>
                <div className='text-2xl font-semibold tracking-tight tabular-nums'>
                  {kpi.value}
                </div>
                <Badge
                  variant='outline'
                  className={cn(
                    'gap-1 border-transparent tabular-nums',
                    kpi.positive
                      ? 'bg-success-soft text-success-strong'
                      : 'bg-destructive-soft text-destructive-strong'
                  )}
                >
                  <TrendIcon className='size-3' aria-hidden='true' />
                  {kpi.delta}
                </Badge>
              </div>
              <p className='text-xs text-muted-foreground tabular-nums'>
                vs {kpi.previousValue} previous period
              </p>
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}
