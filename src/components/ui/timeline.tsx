'use client'

import * as React from 'react'
import {
  Timeline as TimelinePrimitive,
  TimelineConnector as TimelineConnectorPrimitive,
  TimelineDescription as TimelineDescriptionPrimitive,
  TimelineItem as TimelineItemPrimitive,
  TimelineMarker as TimelineMarkerPrimitive,
  TimelineTime as TimelineTimePrimitive,
  TimelineTitle as TimelineTitlePrimitive,
  createTimelineController,
  type TimelineStatus,
} from '@ui-sdk/react/timeline'
import { cn } from '@/lib/utils'

function Timeline({
  className,
  ...props
}: React.ComponentProps<typeof TimelinePrimitive>) {
  return (
    <TimelinePrimitive
      data-slot='timeline'
      className={cn(
        'flex flex-col data-horizontal:grid data-horizontal:auto-cols-fr data-horizontal:grid-flow-col data-horizontal:gap-4',
        className
      )}
      {...props}
    />
  )
}

function TimelineItem({
  className,
  ...props
}: React.ComponentProps<typeof TimelineItemPrimitive>) {
  return (
    <TimelineItemPrimitive
      data-slot='timeline-item'
      className={cn(
        'group/timeline-item relative grid grid-cols-[auto_1fr] gap-x-3 pb-6 outline-none last:pb-0 focus-visible:rounded-md focus-visible:ring-2 focus-visible:ring-ring data-horizontal:grid-cols-1 data-horizontal:gap-y-2 data-horizontal:pb-0',
        className
      )}
      {...props}
    />
  )
}

function TimelineMarker({
  className,
  children,
  ...props
}: React.ComponentProps<typeof TimelineMarkerPrimitive>) {
  return (
    <TimelineMarkerPrimitive
      data-slot='timeline-marker'
      className={cn(
        'relative z-10 row-span-3 mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full border bg-card text-muted-foreground data-[complete]:border-primary data-[complete]:bg-primary data-[complete]:text-primary-foreground data-[current]:border-link data-[current]:text-link data-[current]:ring-2 data-[current]:ring-link/20 data-horizontal:row-span-1 [&_svg]:size-3.5',
        className
      )}
      {...props}
    >
      {children ?? (
        <span className='size-2 rounded-full bg-current' aria-hidden='true' />
      )}
    </TimelineMarkerPrimitive>
  )
}

function TimelineConnector({
  className,
  ...props
}: React.ComponentProps<typeof TimelineConnectorPrimitive>) {
  return (
    <TimelineConnectorPrimitive
      data-slot='timeline-connector'
      className={cn(
        'pointer-events-none absolute inset-s-3 top-6.5 bottom-0 w-px -translate-x-1/2 bg-border group-last/timeline-item:hidden group-data-[last]/timeline-item:hidden data-[complete]:bg-primary rtl:translate-x-1/2 data-horizontal:inset-s-6 data-horizontal:inset-e-0 data-horizontal:top-3.5 data-horizontal:bottom-auto data-horizontal:h-px data-horizontal:w-auto data-horizontal:translate-x-0',
        className
      )}
      {...props}
    />
  )
}

function TimelineTitle({
  className,
  ...props
}: React.ComponentProps<typeof TimelineTitlePrimitive>) {
  return (
    <TimelineTitlePrimitive
      data-slot='timeline-title'
      className={cn(
        'col-start-2 text-sm leading-snug font-medium text-foreground data-horizontal:col-start-1',
        className
      )}
      {...props}
    />
  )
}

function TimelineTime({
  className,
  ...props
}: React.ComponentProps<typeof TimelineTimePrimitive>) {
  return (
    <TimelineTimePrimitive
      data-slot='timeline-time'
      className={cn(
        'col-start-2 text-xs text-muted-foreground tabular-nums data-horizontal:col-start-1',
        className
      )}
      {...props}
    />
  )
}

function TimelineDescription({
  className,
  ...props
}: React.ComponentProps<typeof TimelineDescriptionPrimitive>) {
  return (
    <TimelineDescriptionPrimitive
      data-slot='timeline-description'
      className={cn(
        'col-start-2 mt-1 text-sm text-muted-foreground data-horizontal:col-start-1',
        className
      )}
      {...props}
    />
  )
}

export {
  Timeline,
  TimelineConnector,
  TimelineDescription,
  TimelineItem,
  TimelineMarker,
  TimelineTime,
  TimelineTitle,
  createTimelineController,
  type TimelineStatus,
}
