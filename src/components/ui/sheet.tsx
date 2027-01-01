'use client'

import type { ComponentProps } from 'react'
import { cn } from '@/lib/utils'
import { DialogContent } from '@/components/ui/dialog'

export {
  Dialog as Sheet,
  DialogTrigger as SheetTrigger,
  DialogClose as SheetClose,
  DialogTitle as SheetTitle,
  DialogDescription as SheetDescription,
} from '@ui-sdk/react/dialog'

export function SheetContent({
  className,
  side = 'right',
  ...props
}: ComponentProps<typeof DialogContent> & {
  side?: 'top' | 'right' | 'bottom' | 'left'
}) {
  return (
    <DialogContent
      data-side={side}
      className={cn(
        'inset-auto m-0 flex max-h-dvh max-w-none rounded-none border-0 p-0',
        side === 'right' &&
          'inset-y-0 inset-e-0 h-full w-3/4 rounded-s-xl border-s sm:max-w-sm',
        side === 'left' &&
          'inset-y-0 inset-s-0 h-full w-3/4 rounded-e-xl border-e sm:max-w-sm',
        side === 'top' && 'inset-x-0 top-0 w-full rounded-b-xl border-b',
        side === 'bottom' && 'inset-x-0 bottom-0 w-full rounded-t-xl border-t',
        className
      )}
      {...props}
    />
  )
}

export function SheetHeader({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      data-slot='sheet-header'
      className={cn('flex flex-col gap-4 p-4', className)}
      {...props}
    />
  )
}

export function SheetFooter({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      data-slot='sheet-footer'
      className={cn('mt-auto flex flex-col gap-2 p-4', className)}
      {...props}
    />
  )
}
