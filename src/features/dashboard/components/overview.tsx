import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceLine,
  XAxis,
  YAxis,
} from 'recharts'
import {
  type ChartConfig,
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
} from '@/components/ui/chart'
import { type RevenuePoint } from '../data/dashboard-data'

const overviewChartConfig = {
  current: {
    label: 'Current period',
    color: 'var(--chart-1)',
  },
  previous: {
    label: 'Previous period',
    color: 'var(--chart-2)',
  },
} satisfies ChartConfig

function formatCompactCurrency(value: number) {
  if (value >= 1000) {
    return `$${Math.round(value / 1000)}k`
  }
  return `$${value}`
}

export function Overview({
  data,
  averageRevenue,
}: {
  data: RevenuePoint[]
  averageRevenue: number
}) {
  return (
    <ChartContainer config={overviewChartConfig} className='h-80 w-full'>
      <AreaChart
        data={data}
        margin={{ top: 10, right: 12, left: 4, bottom: 0 }}
      >
        <CartesianGrid vertical={false} strokeDasharray='3 3' />
        <XAxis
          dataKey='label'
          tickLine={false}
          axisLine={false}
          tickMargin={8}
          fontSize={12}
        />
        <YAxis
          tickLine={false}
          axisLine={false}
          tickMargin={6}
          fontSize={12}
          width={48}
          tickFormatter={formatCompactCurrency}
        />
        <ChartTooltip
          content={
            <ChartTooltipContent
              valueFormatter={(val) =>
                typeof val === 'number' ? `$${val.toLocaleString()}` : val
              }
            />
          }
        />
        <ReferenceLine
          y={averageRevenue}
          stroke='var(--chart-3)'
          strokeDasharray='4 4'
        />
        <Area
          type='monotone'
          dataKey='previous'
          stroke='var(--color-previous)'
          strokeWidth={1.75}
          strokeDasharray='4 4'
          fill='var(--color-previous)'
          fillOpacity={0.05}
        />
        <Area
          type='monotone'
          dataKey='current'
          stroke='var(--color-current)'
          strokeWidth={2}
          fill='var(--color-current)'
          fillOpacity={0.14}
        />
        <ChartLegend content={<ChartLegendContent />} />
      </AreaChart>
    </ChartContainer>
  )
}
