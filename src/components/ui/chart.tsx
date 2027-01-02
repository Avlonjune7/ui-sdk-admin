'use client'

import * as React from 'react'
import { Legend, ResponsiveContainer, Tooltip } from 'recharts'
import { cn } from '@/lib/utils'

export type ChartConfig = Record<
  string,
  {
    label: React.ReactNode
    color?: string
    icon?: React.ComponentType<{ className?: string }>
  }
>

type ChartContextValue = {
  config: ChartConfig
}

const ChartContext = React.createContext<ChartContextValue | null>(null)

function useChart() {
  const context = React.useContext(ChartContext)
  if (!context) {
    throw new Error('useChart must be used within a <ChartContainer />')
  }
  return context
}

function ChartContainer({
  config,
  className,
  style,
  children,
  ...props
}: React.ComponentProps<'div'> & {
  config: ChartConfig
  children: React.ComponentProps<typeof ResponsiveContainer>['children']
}) {
  const colorVars = React.useMemo(() => {
    const vars: Record<string, string> = {}
    for (const [key, item] of Object.entries(config)) {
      if (item.color) {
        vars[`--color-${key}`] = item.color
      }
    }
    return vars
  }, [config])

  return (
    <ChartContext value={{ config }}>
      <div
        data-slot='chart'
        dir='ltr'
        style={{ ...colorVars, ...style }}
        className={cn(
          'flex h-72 w-full justify-center text-xs [&_.recharts-cartesian-axis-tick_text]:fill-muted-foreground [&_.recharts-cartesian-grid_line]:stroke-border/70 [&_.recharts-curve.recharts-tooltip-cursor]:stroke-border [&_.recharts-rectangle.recharts-tooltip-cursor]:fill-muted/50 [&_.recharts-surface:focus-visible]:outline-2 [&_.recharts-surface:focus-visible]:outline-ring',
          className
        )}
        {...props}
      >
        <ResponsiveContainer width='100%' height='100%'>
          {children}
        </ResponsiveContainer>
      </div>
    </ChartContext>
  )
}

const ChartTooltip = Tooltip

type TooltipPayloadItem = {
  name?: string | number
  dataKey?: string | number
  value?: number | string
  color?: string
  payload?: Record<string, unknown>
}

function ChartTooltipContent({
  active,
  payload,
  label,
  className,
  hideLabel = false,
  indicator = 'dot',
  valueFormatter,
  labelFormatter,
}: {
  active?: boolean
  payload?: readonly TooltipPayloadItem[]
  label?: string | number
  className?: string
  hideLabel?: boolean
  indicator?: 'dot' | 'line'
  valueFormatter?: (value: number | string, key: string) => React.ReactNode
  labelFormatter?: (label: string | number | undefined) => React.ReactNode
}) {
  const { config } = useChart()

  if (!active || !payload?.length) {
    return null
  }

  const resolvedLabel = labelFormatter ? labelFormatter(label) : label

  return (
    <div
      data-slot='chart-tooltip'
      className={cn(
        'grid min-w-36 items-start gap-1.5 rounded-lg border bg-popover px-3 py-2 text-xs text-popover-foreground shadow-floating',
        className
      )}
    >
      {!hideLabel && resolvedLabel !== undefined && resolvedLabel !== '' && (
        <div className='font-medium text-foreground'>{resolvedLabel}</div>
      )}
      <div className='grid gap-1'>
        {payload.map((item, index) => {
          const key = String(item.dataKey ?? item.name ?? index)
          const itemConfig = config[key]
          const indicatorColor =
            itemConfig?.color ??
            item.color ??
            (typeof item.payload?.fill === 'string'
              ? item.payload.fill
              : 'var(--primary)')
          const displayLabel = itemConfig?.label ?? item.name ?? key
          const rawValue = item.value ?? ''
          const displayValue = valueFormatter
            ? valueFormatter(rawValue, key)
            : typeof rawValue === 'number'
              ? rawValue.toLocaleString()
              : rawValue

          return (
            <div
              key={`${key}-${index}`}
              className='flex items-center justify-between gap-4'
            >
              <div className='flex items-center gap-1.5 text-muted-foreground'>
                <span
                  aria-hidden='true'
                  className={cn(
                    'shrink-0 rounded-xs',
                    indicator === 'dot' ? 'size-2 rounded-full' : 'h-0.5 w-3'
                  )}
                  style={{ backgroundColor: indicatorColor }}
                />
                <span>{displayLabel}</span>
              </div>
              <span className='font-medium text-foreground tabular-nums'>
                {displayValue}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}

const ChartLegend = Legend

type LegendPayloadItem = {
  value?: string | number
  dataKey?: string | number
  color?: string
}

function ChartLegendContent({
  payload,
  className,
}: {
  payload?: readonly LegendPayloadItem[]
  className?: string
}) {
  const { config } = useChart()

  if (!payload?.length) {
    return null
  }

  return (
    <div
      data-slot='chart-legend'
      className={cn(
        'flex flex-wrap items-center justify-center gap-4 pt-3 text-xs text-muted-foreground',
        className
      )}
    >
      {payload.map((item, index) => {
        const key = String(item.dataKey ?? item.value ?? index)
        const itemConfig = config[key]
        const color = itemConfig?.color ?? item.color ?? 'var(--primary)'
        return (
          <div key={`${key}-${index}`} className='flex items-center gap-1.5'>
            <span
              aria-hidden='true'
              className='size-2 shrink-0 rounded-full'
              style={{ backgroundColor: color }}
            />
            <span>{itemConfig?.label ?? item.value}</span>
          </div>
        )
      })}
    </div>
  )
}

export {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
}
