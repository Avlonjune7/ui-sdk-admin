'use client'

import type { ComponentProps } from 'react'
import { PopoverContent as PrimitiveContent } from '@ui-sdk/react/popover'
import { cn } from '@/lib/utils'

export {
  Popover,
  PopoverTrigger,
  PopoverTitle,
  PopoverDescription,
} from '@ui-sdk/react/popover'

export function PopoverContent({
  className,
  ...props
}: ComponentProps<typeof PrimitiveContent>) {
  return (
    <PrimitiveContent
      className={cn('max-w-(--available-width)', className)}
      {...props}
    />
  )
}

export function PopoverHeader({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      data-slot='popover-header'
      className={cn('flex flex-col gap-1', className)}
      {...props}
    />
  )
}
