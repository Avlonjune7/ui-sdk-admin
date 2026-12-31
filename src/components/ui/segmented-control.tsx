'use client'

import * as React from 'react'
import {
  SegmentedControl as SegmentedControlPrimitive,
  SegmentedControlIndicator as SegmentedControlIndicatorPrimitive,
  SegmentedControlItem as SegmentedControlItemPrimitive,
  createSegmentedControlController,
} from '@ui-sdk/react/segmented-control'
import { cn } from '@/lib/utils'

function SegmentedControlIndicator({
  className,
  ...props
}: React.ComponentProps<typeof SegmentedControlIndicatorPrimitive>) {
  return (
    <SegmentedControlIndicatorPrimitive
      data-slot='segmented-control-indicator'
      className={cn(
        'pointer-events-none absolute top-(--segmented-control-indicator-top) left-(--segmented-control-indicator-left) -z-10 h-(--segmented-control-indicator-height) w-(--segmented-control-indicator-width) rounded-md bg-card shadow-xs transition-[top,left,width,height] duration-200 ease-out not-data-[visible]:hidden data-[activation-direction=none]:transition-none motion-reduce:transition-none',
        className
      )}
      {...props}
    />
  )
}

function SegmentedControl({
  className,
  children,
  withIndicator = true,
  ...props
}: React.ComponentProps<typeof SegmentedControlPrimitive> & {
  withIndicator?: boolean
}) {
  return (
    <SegmentedControlPrimitive
      data-slot='segmented-control'
      className={cn(
        'relative isolate inline-flex h-9 items-center rounded-lg bg-muted p-1 text-muted-foreground data-disabled:opacity-50 data-vertical:h-auto data-vertical:flex-col data-vertical:items-stretch',
        className
      )}
      {...props}
    >
      {typeof children === 'function' ? (
        (state) => (
          <>
            {withIndicator && <SegmentedControlIndicator />}
            {children(state)}
          </>
        )
      ) : (
        <>
          {withIndicator && <SegmentedControlIndicator />}
          {children}
        </>
      )}
    </SegmentedControlPrimitive>
  )
}

function SegmentedControlItem({
  className,
  ...props
}: React.ComponentProps<typeof SegmentedControlItemPrimitive>) {
  return (
    <SegmentedControlItemPrimitive
      data-slot='segmented-control-item'
      className={cn(
        "inline-flex h-full items-center justify-center gap-1.5 rounded-md px-3 py-1 text-sm font-medium whitespace-nowrap text-muted-foreground transition-colors outline-none select-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring data-checked:text-foreground data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    />
  )
}

export {
  SegmentedControl,
  SegmentedControlIndicator,
  SegmentedControlItem,
  createSegmentedControlController,
}
