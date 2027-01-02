import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from 'recharts'
import {
  type ChartConfig,
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
} from '@/components/ui/chart'
import { type TrafficPoint } from '../data/dashboard-data'
import { areaProps } from './area-props'

const trafficConfig = {
  clicks: {
    label: 'Total Clicks',
    color: 'var(--chart-1)',
  },
  uniques: {
    label: 'Unique Visitors',
    color: 'var(--chart-2)',
  },
} satisfies ChartConfig

export function AnalyticsChart({ data }: { data: TrafficPoint[] }) {
  return (
    <ChartContainer config={trafficConfig} className='h-72 w-full'>
      <AreaChart
        title='Traffic Overview'
        data={data}
        margin={{ top: 8, right: 12, left: 0, bottom: 0 }}
      >
        <CartesianGrid vertical={false} strokeDasharray='3 3' />
        <XAxis
          dataKey='name'
          fontSize={12}
          tickLine={false}
          axisLine={false}
          tickMargin={8}
        />
        <YAxis fontSize={12} tickLine={false} axisLine={false} width={42} />
        <ChartTooltip content={<ChartTooltipContent />} />
        <Area {...areaProps('clicks')} />
        <Area {...areaProps('uniques')} />
        <ChartLegend content={<ChartLegendContent />} />
      </AreaChart>
    </ChartContainer>
  )
}
