import { Area, AreaChart, ResponsiveContainer, XAxis, YAxis } from 'recharts'

const data = [
  { name: 'Mon', clicks: 640, uniques: 410 },
  { name: 'Tue', clicks: 780, uniques: 520 },
  { name: 'Wed', clicks: 710, uniques: 490 },
  { name: 'Thu', clicks: 920, uniques: 630 },
  { name: 'Fri', clicks: 850, uniques: 580 },
  { name: 'Sat', clicks: 540, uniques: 390 },
  { name: 'Sun', clicks: 610, uniques: 440 },
]

export function AnalyticsChart() {
  return (
    <div dir='ltr'>
      <ResponsiveContainer width='100%' height={300}>
        <AreaChart data={data}>
          <XAxis
            dataKey='name'
            stroke='var(--muted-foreground)'
            fontSize={12}
            tickLine={false}
            axisLine={false}
          />
          <YAxis
            stroke='var(--muted-foreground)'
            fontSize={12}
            tickLine={false}
            axisLine={false}
          />
          <Area
            type='monotone'
            dataKey='clicks'
            stroke='currentColor'
            className='text-primary'
            fill='currentColor'
            fillOpacity={0.15}
          />
          <Area
            type='monotone'
            dataKey='uniques'
            stroke='currentColor'
            className='text-muted-foreground'
            fill='currentColor'
            fillOpacity={0.1}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}
