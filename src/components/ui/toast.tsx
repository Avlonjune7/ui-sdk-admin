'use client'

import * as React from 'react'
import * as ToastPrimitive from '@ui-sdk/react/toast'
import {
  CircleCheckIcon,
  InfoIcon,
  Loader2Icon,
  OctagonXIcon,
  TriangleAlertIcon,
  XIcon,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useIsMobile } from '@/hooks/use-mobile'
import { Button } from '@/components/ui/button'

const toast = ToastPrimitive.toast
const createToaster = ToastPrimitive.createToaster

function ToastRegion({
  className,
  ...props
}: React.ComponentProps<typeof ToastPrimitive.ToastRegion>) {
  return (
    <ToastPrimitive.ToastRegion
      className={cn(
        'group/region pointer-events-none fixed inset-auto z-50 m-4 w-full max-w-[min(24rem,calc(100vw-2rem))] overflow-visible border-0 bg-transparent p-0 outline-none data-[align=center]:left-1/2 data-[align=center]:mx-0 data-[align=center]:-translate-x-1/2 data-[align=end]:inset-e-0 data-[align=start]:inset-s-0 data-[side=bottom]:bottom-0 data-[side=top]:top-0',
        className
      )}
      {...props}
    />
  )
}

function Toast({
  className,
  ...props
}: React.ComponentProps<typeof ToastPrimitive.Toast>) {
  return (
    <ToastPrimitive.Toast
      className={cn(
        'group/toast pointer-events-auto absolute inset-e-0 bottom-0 z-[calc(1000-var(--toast-index))] w-full origin-bottom rounded-lg border bg-popover text-popover-foreground shadow-floating will-change-transform outline-none select-none group-data-[side=top]/region:top-0 group-data-[side=top]/region:bottom-auto group-data-[side=top]/region:origin-top focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring',
        '[--dir:-1] [--gap:0.75rem] [--height:var(--toast-front-height,var(--toast-height))] [--offset-y:calc(var(--dir)*(var(--toast-offset,0px)+(var(--toast-index)*var(--gap)))+var(--toast-swipe-y,0px))] [--peek:0.75rem] [--scale:calc(max(0,1-(var(--toast-index)*0.1)))] [--shrink:calc(1-var(--scale))] group-data-[side=top]/region:[--dir:1]',
        'h-(--height) [transform:translateX(var(--toast-swipe-x,0px))_translateY(calc(var(--toast-swipe-y,0px)+(var(--dir)*((var(--toast-index)*var(--peek))+(var(--shrink)*var(--height))))))_scale(var(--scale))] [transition:transform_500ms_cubic-bezier(0.22,1,0.36,1),opacity_500ms,height_150ms] data-swiping:transition-none',
        "after:absolute after:inset-s-0 after:top-full after:h-[calc(var(--gap)+1px)] after:w-full after:content-[''] group-data-[side=top]/region:after:top-auto group-data-[side=top]/region:after:bottom-full",
        'data-expanded:h-(--toast-height) data-expanded:[transform:translateX(var(--toast-swipe-x,0px))_translateY(var(--offset-y))]',
        'data-starting-style:[transform:translateY(calc(var(--dir)*-150%))]',
        '[&[data-ending-style]:not([data-swipe-direction])]:[transform:translateY(calc(var(--dir)*-150%))]',
        'data-ending-style:data-[swipe-direction=down]:[transform:translateY(calc(var(--toast-swipe-y,0px)+150%))]',
        'data-ending-style:data-[swipe-direction=left]:[transform:translateX(calc(var(--toast-swipe-x,0px)-150%))_translateY(var(--offset-y))]',
        'data-ending-style:data-[swipe-direction=right]:[transform:translateX(calc(var(--toast-swipe-x,0px)+150%))_translateY(var(--offset-y))]',
        'data-ending-style:data-[swipe-direction=up]:[transform:translateY(calc(var(--toast-swipe-y,0px)-150%))]',
        'data-expanded:data-ending-style:data-[swipe-direction=down]:[transform:translateY(calc(var(--toast-swipe-y,0px)+150%))]',
        'data-expanded:data-ending-style:data-[swipe-direction=left]:[transform:translateX(calc(var(--toast-swipe-x,0px)-150%))_translateY(var(--offset-y))]',
        'data-expanded:data-ending-style:data-[swipe-direction=right]:[transform:translateX(calc(var(--toast-swipe-x,0px)+150%))_translateY(var(--offset-y))]',
        'data-expanded:data-ending-style:data-[swipe-direction=up]:[transform:translateY(calc(var(--toast-swipe-y,0px)-150%))]',
        className
      )}
      {...props}
    />
  )
}

function ToastContent({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot='toast-content'
      className={cn(
        'relative flex h-full items-start gap-3 overflow-hidden p-4 transition-opacity duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] group-not-data-front/toast:opacity-0 group-data-expanded/toast:opacity-100',
        className
      )}
      {...props}
    />
  )
}

function ToastTitle({
  className,
  ...props
}: React.ComponentProps<typeof ToastPrimitive.ToastTitle>) {
  return (
    <ToastPrimitive.ToastTitle
      className={cn('text-sm font-medium', className)}
      {...props}
    />
  )
}

function ToastDescription({
  className,
  render = <div />,
  ...props
}: React.ComponentProps<typeof ToastPrimitive.ToastDescription>) {
  return (
    <ToastPrimitive.ToastDescription
      render={render}
      className={cn('w-full text-sm text-muted-foreground', className)}
      {...props}
    />
  )
}

function ToastAction({
  className,
  render = <Button variant='outline' size='sm' />,
  ...props
}: React.ComponentProps<typeof ToastPrimitive.ToastAction>) {
  return (
    <ToastPrimitive.ToastAction
      render={render}
      className={cn('shrink-0', className)}
      {...props}
    />
  )
}

function ToastClose({
  className,
  children,
  render = <Button variant='ghost' size='icon-sm' />,
  ...props
}: React.ComponentProps<typeof ToastPrimitive.ToastClose>) {
  return (
    <ToastPrimitive.ToastClose
      aria-label='Close toast'
      render={render}
      className={cn(
        "absolute inset-e-2 top-2 size-6 text-muted-foreground opacity-0 transition-opacity group-hover/toast:opacity-100 after:absolute after:-inset-1 after:content-[''] hover:text-foreground focus-visible:opacity-100",
        className
      )}
      {...props}
    >
      {children ?? <XIcon aria-hidden='true' />}
    </ToastPrimitive.ToastClose>
  )
}

function ToastIcon({ type }: { type: string | undefined }) {
  let icon: React.ReactNode = null

  if (type === 'success') {
    icon = <CircleCheckIcon className='text-success' aria-hidden='true' />
  } else if (type === 'info') {
    icon = <InfoIcon aria-hidden='true' />
  } else if (type === 'warning') {
    icon = (
      <TriangleAlertIcon className='text-warning-strong' aria-hidden='true' />
    )
  } else if (type === 'error') {
    icon = <OctagonXIcon className='text-destructive' aria-hidden='true' />
  } else if (type === 'loading') {
    icon = <Loader2Icon className='animate-spin' aria-hidden='true' />
  }

  if (!icon) {
    return null
  }

  return (
    <span
      data-slot='toast-icon'
      className="mt-0.5 shrink-0 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4"
    >
      {icon}
    </span>
  )
}

function Toaster({
  children,
  side,
  align,
  ...props
}: Omit<React.ComponentProps<typeof ToastPrimitive.ToastRegion>, 'children'> & {
  children?: React.ReactNode
}) {
  const isMobile = useIsMobile()

  return (
    <>
      {children}
      <ToastRegion
        side={side ?? (isMobile ? 'top' : 'bottom')}
        align={align ?? (isMobile ? 'center' : 'end')}
        {...props}
      >
        {(toastItem) => (
          <Toast>
            <ToastContent>
              <ToastIcon type={toastItem.type} />
              <div className='flex min-w-0 flex-1 flex-col gap-1'>
                <ToastTitle className='pe-5' />
                <ToastDescription />
              </div>
              {toastItem.action && <ToastAction />}
              <ToastClose />
            </ToastContent>
          </Toast>
        )}
      </ToastRegion>
    </>
  )
}

export {
  Toaster,
  Toast,
  ToastAction,
  ToastClose,
  ToastContent,
  ToastDescription,
  ToastRegion,
  ToastTitle,
  createToaster,
  toast,
}
