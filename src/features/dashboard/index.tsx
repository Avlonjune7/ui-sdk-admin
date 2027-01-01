import { useState } from 'react'
import { differenceInCalendarDays } from 'date-fns'
import { Download } from 'lucide-react'
import { triggerCsvDownload } from '@/lib/download-csv'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  SegmentedControl,
  SegmentedControlItem,
} from '@/components/ui/segmented-control'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { toast } from '@/components/ui/toast'
import { DateRangePicker, type DateRange } from '@/components/date-range-picker'
import { settingsLinks } from '@/components/layout/data/settings-links'
import { Header } from '@/components/layout/header'
import { HeaderActions } from '@/components/layout/header-actions'
import { Main } from '@/components/layout/main'
import { TopNav } from '@/components/layout/top-nav'
import { type NavLink } from '@/components/layout/types'
import { Analytics } from './components/analytics'
import { ChannelMix } from './components/channel-mix'
import { KpiCards } from './components/kpi-cards'
import { Overview } from './components/overview'
import { RecentSales } from './components/recent-sales'
import { Reports } from './components/reports'
import {
  buildDashboardCsv,
  getDashboardSnapshot,
  type DashboardPeriod,
} from './data/dashboard-data'

function inferPeriodFromRange(range: DateRange | undefined): DashboardPeriod {
  if (!range?.from || !range?.to) return '30d'
  const span = Math.abs(differenceInCalendarDays(range.to, range.from)) + 1
  if (span <= 10) return '7d'
  if (span <= 45) return '30d'
  if (span <= 120) return '90d'
  return '12m'
}

export function Dashboard() {
  const [period, setPeriod] = useState<DashboardPeriod>('30d')
  const [dateRange, setDateRange] = useState<DateRange | undefined>(undefined)

  const snapshot = getDashboardSnapshot(period)

  const handleExportCsv = () => {
    const csv = buildDashboardCsv(period, snapshot)
    triggerCsvDownload(`dashboard-${period}.csv`, csv)
    toast.success(`Exported ${snapshot.label.toLowerCase()} CSV`)
  }

  return (
    <>
      <Header>
        <TopNav links={topNav} className='me-auto' />
        <HeaderActions searchClassName='' />
      </Header>

      <Main className='space-y-4'>
        <div className='flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between'>
          <div>
            <h1 className='text-2xl font-semibold tracking-tight'>Dashboard</h1>
            <p className='text-sm text-muted-foreground'>
              Deterministic revenue, channel mix, and operational SLA overview (
              {snapshot.label.toLowerCase()}).
            </p>
          </div>
          <div className='flex flex-wrap items-center gap-2'>
            <SegmentedControl
              aria-label='Reporting period'
              value={period}
              onValueChange={(next) => {
                if (next) {
                  setPeriod(next as DashboardPeriod)
                  setDateRange(undefined)
                }
              }}
            >
              <SegmentedControlItem value='7d'>7D</SegmentedControlItem>
              <SegmentedControlItem value='30d'>30D</SegmentedControlItem>
              <SegmentedControlItem value='90d'>90D</SegmentedControlItem>
              <SegmentedControlItem value='12m'>12M</SegmentedControlItem>
            </SegmentedControl>
            <DateRangePicker
              anchorDate={new Date(2026, 9, 31)}
              min='2020-01-01'
              value={dateRange}
              onChange={(nextRange) => {
                setDateRange(nextRange)
                if (nextRange?.from && nextRange?.to) {
                  setPeriod(inferPeriodFromRange(nextRange))
                }
              }}
            />
            <Button type='button' onClick={handleExportCsv}>
              <Download className='size-4' aria-hidden='true' />
              Export CSV
            </Button>
          </div>
        </div>

        <Tabs defaultValue='overview' className='space-y-4'>
          <div className='w-full overflow-x-auto pb-1'>
            <TabsList aria-label='Dashboard sections'>
              <TabsTrigger value='overview'>Overview</TabsTrigger>
              <TabsTrigger value='analytics'>Analytics</TabsTrigger>
              <TabsTrigger value='reports'>Reports</TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value='overview' className='space-y-4'>
            <KpiCards items={snapshot.kpis} />

            <div className='grid grid-cols-1 gap-4 lg:grid-cols-12'>
              <Card className='lg:col-span-7'>
                <CardHeader>
                  <CardTitle>Revenue Comparison</CardTitle>
                  <CardDescription>
                    Current vs previous period with dashed period average ($
                    {snapshot.averageRevenue.toLocaleString()})
                  </CardDescription>
                </CardHeader>
                <CardContent className='ps-2'>
                  <Overview
                    data={snapshot.revenueSeries}
                    averageRevenue={snapshot.averageRevenue}
                  />
                </CardContent>
              </Card>

              <Card className='lg:col-span-5'>
                <CardHeader>
                  <CardTitle>Revenue by Channel</CardTitle>
                  <CardDescription>
                    Gross volume distribution across acquisition channels
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ChannelMix
                    channels={snapshot.channels}
                    totalRevenue={snapshot.totalRevenue}
                  />
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Recent Transactions</CardTitle>
                <CardDescription>
                  Hover or focus a customer name to inspect account tier and
                  lifetime activity.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <RecentSales />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value='analytics' className='space-y-4'>
            <Analytics trafficSeries={snapshot.trafficSeries} />
          </TabsContent>

          <TabsContent value='reports' className='space-y-4'>
            <Reports />
          </TabsContent>
        </Tabs>
      </Main>
    </>
  )
}

const topNav = [
  {
    title: 'Overview',
    link: { to: '/' },
  },
  {
    title: 'Tasks',
    link: { to: '/tasks' },
  },
  {
    title: 'Users',
    link: { to: '/users' },
  },
  {
    ...settingsLinks.profile,
    title: 'Settings',
  },
] satisfies NavLink[]
