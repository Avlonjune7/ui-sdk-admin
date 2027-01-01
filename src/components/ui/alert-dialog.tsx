'use client'

import type { ComponentProps } from 'react'
import {
  AlertDialogBackdrop as AlertDialogOverlay,
  AlertDialogClose,
  AlertDialogContent as PrimitiveContent,
} from '@ui-sdk/react/alert-dialog'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { DialogHeader, DialogFooter } from '@/components/ui/dialog'

export {
  AlertDialog,
  AlertDialogTrigger,
  AlertDialogTitle,
  AlertDialogDescription,
} from '@ui-sdk/react/alert-dialog'
export { AlertDialogOverlay }

export function AlertDialogContent({
  className,
  ...props
}: ComponentProps<typeof PrimitiveContent>) {
  return (
    <>
      <AlertDialogOverlay />
      <PrimitiveContent
        className={cn('grid grid-cols-1', className)}
        {...props}
      />
    </>
  )
}

export function AlertDialogHeader(props: ComponentProps<'div'>) {
  return <DialogHeader data-slot='alert-dialog-header' {...props} />
}

export function AlertDialogFooter(props: ComponentProps<'div'>) {
  return <DialogFooter data-slot='alert-dialog-footer' {...props} />
}

type AlertDialogButtonProps = ComponentProps<typeof AlertDialogClose> &
  Pick<ComponentProps<typeof Button>, 'variant' | 'size'>

export function AlertDialogAction({
  variant,
  size,
  ...props
}: AlertDialogButtonProps) {
  return (
    <AlertDialogClose
      value='confirm'
      render={<Button variant={variant} size={size} />}
      {...props}
    />
  )
}

export function AlertDialogCancel({
  variant = 'secondary',
  size,
  ...props
}: AlertDialogButtonProps) {
  return (
    <AlertDialogClose
      render={<Button variant={variant} size={size} />}
      {...props}
    />
  )
}
