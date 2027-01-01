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
    <div className='grid gap-cards @min-[640px]/content:grid-cols-2 @min-[1160px]/content:grid-cols-4'>
      {items.map((kpi) => {
        const Icon = KPI_ICONS[kpi.id] ?? Activity
        const TrendIcon = kpi.direction === 'up' ? TrendingUp : TrendingDown

        return (
          <Card key={kpi.id} className='@container/kpi gap-4'>
            <CardHeader className='flex flex-row items-center justify-between px-5 pb-2 @max-[290px]/kpi:px-4'>
              <CardTitle className='text-sm/[1.35] font-(number:--weight-heading) text-subtle'>
                {kpi.title}
              </CardTitle>
              <Icon
                className='size-4 text-muted-foreground'
                aria-hidden='true'
              />
            </CardHeader>
            <CardContent className='space-y-2 px-5 @max-[290px]/kpi:px-4'>
              <div className='flex flex-wrap items-center justify-between gap-1.5'>
                <div className='text-page-title tracking-[-0.04em] tabular-nums @max-[290px]/kpi:text-2xl'>
                  {kpi.value}
                </div>
                <Badge
                  variant='outline'
                  className={cn(
                    'gap-1 border-transparent px-1.25 tabular-nums',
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
