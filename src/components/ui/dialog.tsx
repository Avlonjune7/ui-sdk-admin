'use client'

import type { ComponentProps } from 'react'
import {
  DialogBackdrop as DialogOverlay,
  DialogClose,
  DialogContent as PrimitiveContent,
} from '@ui-sdk/react/dialog'
import { XIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

export {
  Dialog,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
} from '@ui-sdk/react/dialog'
export { DialogOverlay, DialogClose }

export function DialogContent({
  className,
  children,
  showCloseButton = true,
  ...props
}: ComponentProps<typeof PrimitiveContent> & { showCloseButton?: boolean }) {
  return (
    <>
      <DialogOverlay />
      <PrimitiveContent
        className={cn(
          'grid w-[calc(100%-2rem)] max-w-md grid-cols-1',
          className
        )}
        {...props}
      >
        {(state) => (
          <>
            {typeof children === 'function' ? children(state) : children}
            {showCloseButton && (
              <DialogClose
                aria-label='Close'
                className='absolute inset-e-2 top-2 border-0 bg-transparent'
              >
                <XIcon aria-hidden='true' />
              </DialogClose>
            )}
          </>
        )}
      </PrimitiveContent>
    </>
  )
}

export function DialogHeader({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      data-slot='dialog-header'
      className={cn('flex flex-col gap-4 text-center sm:text-start', className)}
      {...props}
    />
  )
}

export function DialogFooter({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      data-slot='dialog-footer'
      className={cn(
        'flex flex-col-reverse gap-2 sm:flex-row sm:justify-end',
        className
      )}
      {...props}
    />
  )
}
