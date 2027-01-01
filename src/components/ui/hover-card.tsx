'use client'

import type { ComponentProps } from 'react'
import { HoverCardContent as PrimitiveContent } from '@ui-sdk/react/hover-card'
import { cn } from '@/lib/utils'

export {
  HoverCard,
  HoverCardArrow,
  HoverCardTrigger,
  createHoverCardController,
} from '@ui-sdk/react/hover-card'

export function HoverCardContent({
  className,
  ...props
}: ComponentProps<typeof PrimitiveContent>) {
  return (
    <PrimitiveContent
      align='start'
      sideOffset={6}
      className={cn('max-w-[min(20rem,var(--available-width))]', className)}
      {...props}
    />
  )
}
