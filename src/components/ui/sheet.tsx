'use client'

import * as React from 'react'
import * as SheetPrimitive from '@ui-sdk/react/dialog'
import { XIcon } from 'lucide-react'
import { resolveFinalFocus } from '@/lib/resolve-final-focus'
import { cn } from '@/lib/utils'

function Sheet({
  ...props
}: React.ComponentProps<typeof SheetPrimitive.Dialog>) {
  return <SheetPrimitive.Dialog {...props} />
}

function SheetTrigger({
  ...props
}: React.ComponentProps<typeof SheetPrimitive.DialogTrigger>) {
  return <SheetPrimitive.DialogTrigger {...props} />
}

function SheetClose({
  ...props
}: React.ComponentProps<typeof SheetPrimitive.DialogClose>) {
  return <SheetPrimitive.DialogClose {...props} />
}

function SheetOverlay({
  className,
  ...props
}: React.ComponentProps<typeof SheetPrimitive.DialogBackdrop>) {
  return (
    <SheetPrimitive.DialogBackdrop
      className={cn(
        'fixed inset-0 z-50 bg-black/50 duration-200 data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0 data-closed:fill-mode-forwards',
        className
      )}
      {...props}
    />
  )
}

function SheetContent({
  className,
  children,
  side = 'right',
  showCloseButton = true,
  finalFocus,
  onCloseAutoFocus,
  ...props
}: React.ComponentProps<typeof SheetPrimitive.DialogContent> & {
  side?: 'top' | 'right' | 'bottom' | 'left'
  showCloseButton?: boolean
  onCloseAutoFocus?: (event: Event) => void
}) {
  const resolvedFinalFocus = resolveFinalFocus(finalFocus, onCloseAutoFocus)
  const closeButton = showCloseButton ? (
    <SheetPrimitive.DialogClose className='absolute inset-e-4 top-4 rounded-full opacity-70 ring-offset-popover transition-opacity hover:opacity-100 focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:outline-hidden disabled:pointer-events-none'>
      <XIcon className='size-4' />
      <span className='sr-only'>Close</span>
    </SheetPrimitive.DialogClose>
  ) : null

  return (
    <>
      <SheetOverlay />
      <SheetPrimitive.DialogContent
        data-side={side}
        finalFocus={resolvedFinalFocus}
        className={cn(
          'fixed z-50 flex flex-col gap-4 bg-popover text-popover-foreground shadow-floating transition ease-in-out outline-none data-open:animate-in data-open:duration-500 data-closed:animate-out data-closed:duration-300 data-closed:fill-mode-forwards',
          side === 'right' &&
            'inset-y-0 inset-e-0 h-full w-3/4 rounded-s-2xl border-s sm:max-w-sm data-open:slide-in-from-end data-closed:slide-out-to-end',
          side === 'left' &&
            'inset-y-0 inset-s-0 h-full w-3/4 rounded-e-2xl border-e sm:max-w-sm data-open:slide-in-from-start data-closed:slide-out-to-start',
          side === 'top' &&
            'inset-x-0 top-0 h-auto rounded-b-2xl border-b data-open:slide-in-from-top data-closed:slide-out-to-top',
          side === 'bottom' &&
            'inset-x-0 bottom-0 h-auto rounded-t-2xl border-t data-open:slide-in-from-bottom data-closed:slide-out-to-bottom',
          className
        )}
        {...props}
      >
        {typeof children === 'function' ? (
          (state) => (
            <>
              {children(state)}
              {closeButton}
            </>
          )
        ) : (
          <>
            {children}
            {closeButton}
          </>
        )}
      </SheetPrimitive.DialogContent>
    </>
  )
}

function SheetHeader({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot='sheet-header'
      className={cn('flex flex-col gap-1.5 p-4', className)}
      {...props}
    />
  )
}

function SheetFooter({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot='sheet-footer'
      className={cn('mt-auto flex flex-col gap-2 p-4', className)}
      {...props}
    />
  )
}

function SheetTitle({
  className,
  ...props
}: React.ComponentProps<typeof SheetPrimitive.DialogTitle>) {
  return (
    <SheetPrimitive.DialogTitle
      className={cn('font-semibold text-foreground', className)}
      {...props}
    />
  )
}

function SheetDescription({
  className,
  ...props
}: React.ComponentProps<typeof SheetPrimitive.DialogDescription>) {
  return (
    <SheetPrimitive.DialogDescription
      className={cn('text-sm text-muted-foreground', className)}
      {...props}
    />
  )
}

export {
  Sheet,
  SheetTrigger,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetFooter,
  SheetTitle,
  SheetDescription,
}
