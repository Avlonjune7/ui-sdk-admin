import { Cell, Label, Pie, PieChart } from 'recharts'
import {
  type ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from '@/components/ui/chart'
import {
  Progress,
  ProgressIndicator,
  ProgressLabel,
  ProgressTrack,
  ProgressValue,
} from '@/components/ui/progress'
import { type ChannelBreakdown } from '../data/dashboard-data'

const channelChartConfig = {
  direct: { label: 'Direct Web', color: 'var(--chart-1)' },
  enterprise: { label: 'Enterprise Contracts', color: 'var(--chart-2)' },
  marketplace: { label: 'Cloud Marketplace', color: 'var(--chart-3)' },
  partners: { label: 'Channel Partners', color: 'var(--chart-4)' },
} satisfies ChartConfig

export function ChannelMix({
  channels,
  totalRevenue,
}: {
  channels: ChannelBreakdown[]
  totalRevenue: number
}) {
  const formattedTotal =
    totalRevenue >= 1_000_000
      ? `$${(totalRevenue / 1_000_000).toFixed(2)}M`
      : `$${Math.round(totalRevenue / 1000)}k`

  return (
    <div className='flex flex-col gap-4'>
      <ChartContainer
        config={channelChartConfig}
        className='mx-auto h-48 w-full max-w-60'
      >
        <PieChart>
          <ChartTooltip
            content={
              <ChartTooltipContent
                hideLabel
                valueFormatter={(val) =>
                  typeof val === 'number' ? `$${val.toLocaleString()}` : val
                }
              />
            }
          />
          <Pie
            data={channels}
            dataKey='revenue'
            nameKey='key'
            innerRadius={54}
            outerRadius={76}
            strokeWidth={2}
            stroke='var(--card)'
          >
            {channels.map((entry) => (
              <Cell key={entry.key} fill={entry.color} />
            ))}
            <Label
              content={({ viewBox }) => {
                if (viewBox && 'cx' in viewBox && 'cy' in viewBox) {
                  return (
                    <text
                      x={viewBox.cx}
                      y={viewBox.cy}
                      textAnchor='middle'
                      dominantBaseline='middle'
                    >
                      <tspan
                        x={viewBox.cx}
                        y={viewBox.cy}
                        className='fill-foreground text-lg font-semibold tabular-nums'
                      >
                        {formattedTotal}
                      </tspan>
                      <tspan
                        x={viewBox.cx}
                        y={(viewBox.cy ?? 0) + 18}
                        className='fill-muted-foreground text-[11px]'
                      >
                        Gross Mix
                      </tspan>
                    </text>
                  )
                }
                return null
              }}
            />
          </Pie>
        </PieChart>
      </ChartContainer>

      <div className='space-y-3'>
        {channels.map((channel) => (
          <Progress key={channel.key} value={channel.share}>
            <div className='flex items-center justify-between gap-2'>
              <div className='flex items-center gap-2'>
                <span
                  aria-hidden='true'
                  className='size-2 rounded-full'
                  style={{ backgroundColor: channel.color }}
                />
                <ProgressLabel className='text-xs font-medium'>
                  {channel.name}
                </ProgressLabel>
              </div>
              <ProgressValue>
                ${channel.revenue.toLocaleString()} ({channel.share}%)
              </ProgressValue>
            </div>
            <ProgressTrack className='h-1.5'>
              <ProgressIndicator style={{ backgroundColor: channel.color }} />
            </ProgressTrack>
          </Progress>
        ))}
      </div>
    </div>
  )
}
