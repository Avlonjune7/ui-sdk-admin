'use client'

import * as React from 'react'
import {
  Progress as ProgressPrimitive,
  ProgressIndicator as ProgressIndicatorPrimitive,
  ProgressLabel as ProgressLabelPrimitive,
  ProgressTrack as ProgressTrackPrimitive,
  ProgressValue as ProgressValuePrimitive,
} from '@ui-sdk/react/progress'
import { cn } from '@/lib/utils'

function Progress({
  className,
  ...props
}: React.ComponentProps<typeof ProgressPrimitive>) {
  return (
    <ProgressPrimitive
      data-slot='progress'
      className={cn('flex w-full flex-col gap-1.5', className)}
      {...props}
    />
  )
}

function ProgressLabel({
  className,
  ...props
}: React.ComponentProps<typeof ProgressLabelPrimitive>) {
  return (
    <ProgressLabelPrimitive
      data-slot='progress-label'
      className={cn('text-sm leading-none font-medium', className)}
      {...props}
    />
  )
}

function ProgressValue({
  className,
  ...props
}: React.ComponentProps<typeof ProgressValuePrimitive>) {
  return (
    <ProgressValuePrimitive
      data-slot='progress-value'
      className={cn(
        'text-xs font-medium text-muted-foreground tabular-nums',
        className
      )}
      {...props}
    />
  )
}

function ProgressTrack({
  className,
  ...props
}: React.ComponentProps<typeof ProgressTrackPrimitive>) {
  return (
    <ProgressTrackPrimitive
      data-slot='progress-track'
      className={cn(
        'relative h-2 w-full overflow-hidden rounded-full bg-secondary',
        className
      )}
      {...props}
    />
  )
}

function ProgressIndicator({
  className,
  ...props
}: React.ComponentProps<typeof ProgressIndicatorPrimitive>) {
  return (
    <ProgressIndicatorPrimitive
      data-slot='progress-indicator'
      className={cn(
        'h-full rounded-full bg-primary transition-[width] duration-200 ease-out data-[indeterminate]:w-2/5 data-[indeterminate]:animate-pulse motion-reduce:transition-none',
        className
      )}
      {...props}
    />
  )
}

export {
  Progress,
  ProgressIndicator,
  ProgressLabel,
  ProgressTrack,
  ProgressValue,
}
