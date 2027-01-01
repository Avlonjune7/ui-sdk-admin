'use client'

import type { ComponentProps } from 'react'
import {
  Tooltip as PrimitiveTooltip,
  TooltipContent as PrimitiveContent,
} from '@ui-sdk/react/tooltip'
import { cn } from '@/lib/utils'

export { TooltipTrigger } from '@ui-sdk/react/tooltip'

export function Tooltip(props: ComponentProps<typeof PrimitiveTooltip>) {
  return <PrimitiveTooltip delay={0} {...props} />
}

export function TooltipContent({
  className,
  ...props
}: ComponentProps<typeof PrimitiveContent>) {
  return (
    <PrimitiveContent
      side='top'
      sideOffset={6}
      className={cn(
        'max-w-[min(20rem,var(--available-width))] wrap-anywhere',
        className
      )}
      {...props}
    />
  )
}
