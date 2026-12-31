'use client'

import * as React from 'react'
import {
  Meter as MeterPrimitive,
  MeterIndicator as MeterIndicatorPrimitive,
  MeterLabel as MeterLabelPrimitive,
  MeterTrack as MeterTrackPrimitive,
  MeterValue as MeterValuePrimitive,
} from '@ui-sdk/react/meter'
import { cn } from '@/lib/utils'

function Meter({
  className,
  ...props
}: React.ComponentProps<typeof MeterPrimitive>) {
  return (
    <MeterPrimitive
      data-slot='meter'
      className={cn('flex w-full flex-col gap-1.5', className)}
      {...props}
    />
  )
}

function MeterLabel({
  className,
  ...props
}: React.ComponentProps<typeof MeterLabelPrimitive>) {
  return (
    <MeterLabelPrimitive
      data-slot='meter-label'
      className={cn('text-sm leading-none font-medium', className)}
      {...props}
    />
  )
}

function MeterValue({
  className,
  ...props
}: React.ComponentProps<typeof MeterValuePrimitive>) {
  return (
    <MeterValuePrimitive
      data-slot='meter-value'
      className={cn(
        'text-xs font-medium text-muted-foreground tabular-nums',
        className
      )}
      {...props}
    />
  )
}

function MeterTrack({
  className,
  ...props
}: React.ComponentProps<typeof MeterTrackPrimitive>) {
  return (
    <MeterTrackPrimitive
      data-slot='meter-track'
      className={cn(
        'relative h-2 w-full overflow-hidden rounded-full bg-secondary',
        className
      )}
      {...props}
    />
  )
}

type MeterTone = 'default' | 'success' | 'warning' | 'destructive'

const meterToneClasses: Record<MeterTone, string> = {
  default: 'bg-primary',
  success: 'bg-success',
  warning: 'bg-warning',
  destructive: 'bg-destructive',
}

function MeterIndicator({
  className,
  tone = 'default',
  ...props
}: React.ComponentProps<typeof MeterIndicatorPrimitive> & {
  tone?: MeterTone
}) {
  return (
    <MeterIndicatorPrimitive
      data-slot='meter-indicator'
      className={cn(
        'h-full rounded-full transition-[width] duration-200 ease-out motion-reduce:transition-none',
        meterToneClasses[tone],
        className
      )}
      {...props}
    />
  )
}

export {
  Meter,
  MeterIndicator,
  MeterLabel,
  MeterTrack,
  MeterValue,
  type MeterTone,
}
