import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  Progress,
  ProgressIndicator,
  ProgressLabel,
  ProgressTrack,
  ProgressValue,
} from '@/components/ui/progress'
import { CONVERSION_FUNNEL, type TrafficPoint } from '../data/dashboard-data'
import { AnalyticsChart } from './analytics-chart'

export function Analytics({
  trafficSeries,
}: {
  trafficSeries: TrafficPoint[]
}) {
  const totalClicks = trafficSeries.reduce((acc, item) => acc + item.clicks, 0)
  const totalUniques = trafficSeries.reduce(
    (acc, item) => acc + item.uniques,
    0
  )

  return (
    <div className='space-y-4'>
      <Card>
        <CardHeader>
          <CardTitle>Traffic Overview</CardTitle>
          <CardDescription>
            Clicks ({totalClicks.toLocaleString()}) vs unique visitors (
            {totalUniques.toLocaleString()}) in selected window
          </CardDescription>
        </CardHeader>
        <CardContent className='px-6'>
          <AnalyticsChart data={trafficSeries} />
        </CardContent>
      </Card>

      <div className='grid grid-cols-1 gap-4 lg:grid-cols-12'>
        <Card className='lg:col-span-5'>
          <CardHeader>
            <CardTitle>Conversion Funnel</CardTitle>
            <CardDescription>
              End-to-end storefront to paid order completion
            </CardDescription>
          </CardHeader>
          <CardContent className='space-y-4'>
            {CONVERSION_FUNNEL.map((stage) => (
              <Progress key={stage.label} value={stage.rate}>
                <div className='flex items-center justify-between gap-2'>
                  <ProgressLabel className='text-xs font-medium'>
                    {stage.label}
                  </ProgressLabel>
                  <ProgressValue>
                    {stage.count} ({stage.rate}%)
                  </ProgressValue>
                </div>
                <ProgressTrack>
                  <ProgressIndicator />
                </ProgressTrack>
              </Progress>
            ))}
          </CardContent>
        </Card>

        <Card className='lg:col-span-4'>
          <CardHeader>
            <CardTitle>Top Referrers</CardTitle>
            <CardDescription>Primary acquisition channels</CardDescription>
          </CardHeader>
          <CardContent>
            <SimpleBarList
              items={[
                { name: 'Direct & Organic Search', value: 512 },
                { name: 'GitHub & Developer Docs', value: 284 },
                { name: 'Product Hunt Launch', value: 198 },
                { name: 'Partner Integrations', value: 124 },
              ]}
              barClass='bg-primary'
              valueFormatter={(n) => `${n}`}
            />
          </CardContent>
        </Card>

        <Card className='lg:col-span-3'>
          <CardHeader>
            <CardTitle>Devices</CardTitle>
            <CardDescription>Session breakdown by client</CardDescription>
          </CardHeader>
          <CardContent>
            <SimpleBarList
              items={[
                { name: 'Desktop', value: 74 },
                { name: 'Mobile', value: 22 },
                { name: 'Tablet', value: 4 },
              ]}
              barClass='bg-muted-foreground'
              valueFormatter={(n) => `${n}%`}
            />
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

function SimpleBarList({
  items,
  valueFormatter,
  barClass,
}: {
  items: { name: string; value: number }[]
  valueFormatter: (n: number) => string
  barClass: string
}) {
  const max = Math.max(...items.map((i) => i.value), 1)
  return (
    <ul className='space-y-3'>
      {items.map((i) => {
        const width = `${Math.round((i.value / max) * 100)}%`
        return (
          <li key={i.name} className='flex items-center justify-between gap-3'>
            <div className='min-w-0 flex-1'>
              <div className='mb-1 truncate text-xs text-muted-foreground'>
                {i.name}
              </div>
              <div className='h-2 w-full rounded-full bg-muted'>
                <div
                  className={`h-2 rounded-full ${barClass}`}
                  style={{ width }}
                />
              </div>
            </div>
            <div className='ps-2 text-xs font-medium tabular-nums'>
              {valueFormatter(i.value)}
            </div>
          </li>
        )
      })}
    </ul>
  )
}
