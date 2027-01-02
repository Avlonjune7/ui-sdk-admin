'use client'

import type { ComponentProps, ReactNode } from 'react'
import {
  Toast,
  ToastAction,
  ToastClose as PrimitiveClose,
  ToastDescription as PrimitiveDescription,
  ToastRegion,
  ToastTitle,
  type ToastType,
} from '@ui-sdk/react/toast'
import {
  CircleCheckIcon,
  InfoIcon,
  Loader2Icon,
  OctagonXIcon,
  TriangleAlertIcon,
} from 'lucide-react'
import { cn } from '@/lib/utils'

export { createToaster, toast } from '@ui-sdk/react/toast'
export { Toast, ToastAction, ToastRegion, ToastTitle }

export function ToastContent({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      data-slot='toast-content'
      className={cn('min-w-0 flex-1 wrap-anywhere', className)}
      {...props}
    />
  )
}

export function ToastDescription(
  props: ComponentProps<typeof PrimitiveDescription>
) {
  return <PrimitiveDescription render={<div />} {...props} />
}

export function ToastClose(props: ComponentProps<typeof PrimitiveClose>) {
  return <PrimitiveClose aria-label='Close toast' {...props} />
}

const icons: Record<ToastType, ReactNode> = {
  default: null,
  success: <CircleCheckIcon className='text-success' aria-hidden='true' />,
  info: <InfoIcon aria-hidden='true' />,
  warning: (
    <TriangleAlertIcon className='text-warning-strong' aria-hidden='true' />
  ),
  error: (
    <OctagonXIcon className='text-destructive-strong' aria-hidden='true' />
  ),
  loading: (
    <Loader2Icon className='motion-safe:animate-spin' aria-hidden='true' />
  ),
}

export function Toaster({
  children,
  side = 'bottom',
  align = 'end',
  ...props
}: Omit<ComponentProps<typeof ToastRegion>, 'children'> & {
  children?: ReactNode
}) {
  return (
    <>
      {children}
      <ToastRegion side={side} align={align} {...props}>
        {(item) => (
          <Toast>
            {item.type && icons[item.type]}
            <ToastContent>
              <ToastTitle />
              <ToastDescription />
            </ToastContent>
            {item.action && <ToastAction />}
            <ToastClose />
          </Toast>
        )}
      </ToastRegion>
    </>
  )
}
