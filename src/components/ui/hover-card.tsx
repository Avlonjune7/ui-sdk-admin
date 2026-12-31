'use client'

import * as React from 'react'
import {
  HoverCard as HoverCardPrimitive,
  HoverCardArrow as HoverCardArrowPrimitive,
  HoverCardContent as HoverCardContentPrimitive,
  HoverCardTrigger as HoverCardTriggerPrimitive,
  createHoverCardController,
} from '@ui-sdk/react/hover-card'
import { cn } from '@/lib/utils'

function HoverCard({
  ...props
}: React.ComponentProps<typeof HoverCardPrimitive>) {
  return <HoverCardPrimitive {...props} />
}

function HoverCardTrigger({
  className,
  ...props
}: React.ComponentProps<typeof HoverCardTriggerPrimitive>) {
  return (
    <HoverCardTriggerPrimitive
      data-slot='hover-card-trigger'
      className={cn(
        'rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-ring',
        className
      )}
      {...props}
    />
  )
}

function HoverCardContent({
  className,
  align = 'start',
  sideOffset = 6,
  ...props
}: React.ComponentProps<typeof HoverCardContentPrimitive>) {
  return (
    <HoverCardContentPrimitive
      data-slot='hover-card-content'
      align={align}
      sideOffset={sideOffset}
      className={cn(
        'z-50 w-72 origin-(--transform-origin) rounded-xl border bg-popover p-4 text-popover-foreground shadow-floating outline-hidden transition-[opacity,scale] duration-150 data-[ending-style]:scale-96 data-[ending-style]:opacity-0 data-[starting-style]:scale-96 data-[starting-style]:opacity-0 motion-reduce:transition-none',
        className
      )}
      {...props}
    />
  )
}

function HoverCardArrow({
  className,
  ...props
}: React.ComponentProps<typeof HoverCardArrowPrimitive>) {
  return (
    <HoverCardArrowPrimitive
      data-slot='hover-card-arrow'
      className={cn('size-2.5 rotate-45 border bg-popover', className)}
      {...props}
    />
  )
}

export {
  HoverCard,
  HoverCardArrow,
  HoverCardContent,
  HoverCardTrigger,
  createHoverCardController,
}
