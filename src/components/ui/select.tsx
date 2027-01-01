'use client'

import * as React from 'react'
import * as SelectPrimitive from '@ui-sdk/react/select'
import { cn } from '@/lib/utils'

export { Select, SelectGroup, SelectLabel } from '@ui-sdk/react/select'

export function SelectValue({
  className,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.SelectValue>) {
  return (
    <SelectPrimitive.SelectValue
      className={cn('flex min-w-0 items-center gap-2 truncate', className)}
      {...props}
    />
  )
}

export function SelectTrigger({
  className,
  size = 'default',
  variant,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.SelectTrigger> & {
  size?: 'sm' | 'default'
  variant?: 'filter'
}) {
  return (
    <SelectPrimitive.SelectTrigger
      data-size={size}
      data-variant={variant}
      className={cn('min-w-0', size === 'sm' && 'h-7', className)}
      {...props}
    />
  )
}

export function SelectContent({
  className,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.SelectContent>) {
  return (
    <SelectPrimitive.SelectContent
      align='center'
      alignItemWithTrigger={false}
      className={cn('max-w-(--available-width)', className)}
      {...props}
    />
  )
}

export function SelectGroupLabel({
  className,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.SelectGroupLabel>) {
  return (
    <SelectPrimitive.SelectGroupLabel
      className={cn('px-2 py-1.5 text-xs text-muted-foreground', className)}
      {...props}
    />
  )
}

export function SelectItem({
  children,
  ...props
}: Omit<React.ComponentProps<typeof SelectPrimitive.SelectItem>, 'children'> & {
  children?: React.ReactNode
}) {
  return (
    <SelectPrimitive.SelectItem {...props}>
      <SelectPrimitive.SelectItemText className='flex items-center gap-2'>
        {typeof children === 'string' ? children : () => children}
      </SelectPrimitive.SelectItemText>
      <SelectPrimitive.SelectItemIndicator />
    </SelectPrimitive.SelectItem>
  )
}

export function SelectSeparator({
  className,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.SelectSeparator>) {
  return (
    <SelectPrimitive.SelectSeparator
      className={cn('-mx-1 my-1 h-px bg-border', className)}
      {...props}
    />
  )
}
