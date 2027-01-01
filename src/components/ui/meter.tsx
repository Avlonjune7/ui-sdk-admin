'use client'

import { type ComponentProps } from 'react'
import { MeterIndicator as Indicator } from '@ui-sdk/react/meter'
import { cn } from '@/lib/utils'

export { Meter, MeterLabel, MeterTrack, MeterValue } from '@ui-sdk/react/meter'

const meterTones = {
  default: '',
  success: 'bg-success',
  warning: 'bg-warning',
  destructive: 'bg-destructive',
}

export type MeterTone = keyof typeof meterTones

export function MeterIndicator({
  className,
  tone = 'default',
  ...props
}: ComponentProps<typeof Indicator> & { tone?: MeterTone }) {
  return <Indicator className={cn(meterTones[tone], className)} {...props} />
}
