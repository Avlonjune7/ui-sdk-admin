'use client'

import * as React from 'react'
import * as ComboboxPrimitive from '@ui-sdk/react/combobox'
import { XIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

export {
  Combobox,
  ComboboxLabel,
  ComboboxInput,
  ComboboxTrigger,
  ComboboxValue,
  ComboboxList,
  ComboboxEmpty,
  ComboboxGroup,
  createComboboxController,
} from '@ui-sdk/react/combobox'

export function ComboboxClear({
  className,
  children,
  ...props
}: React.ComponentProps<typeof ComboboxPrimitive.ComboboxClear>) {
  return (
    <ComboboxPrimitive.ComboboxClear
      className={cn(
        'inline-flex size-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground disabled:pointer-events-none disabled:opacity-50 data-disabled:pointer-events-none data-disabled:opacity-50',
        className
      )}
      {...props}
    >
      {children ?? <XIcon className='size-4' aria-hidden='true' />}
    </ComboboxPrimitive.ComboboxClear>
  )
}

export function ComboboxContent({
  className,
  ...props
}: React.ComponentProps<typeof ComboboxPrimitive.ComboboxContent>) {
  return (
    <ComboboxPrimitive.ComboboxContent
      align='start'
      className={cn('max-w-(--available-width)', className)}
      {...props}
    />
  )
}

export function ComboboxGroupLabel({
  className,
  ...props
}: React.ComponentProps<typeof ComboboxPrimitive.ComboboxGroupLabel>) {
  return (
    <ComboboxPrimitive.ComboboxGroupLabel
      className={cn(
        'px-2 py-1.5 text-xs font-medium text-muted-foreground',
        className
      )}
      {...props}
    />
  )
}

export function ComboboxItem({
  children,
  ...props
}: Omit<
  React.ComponentProps<typeof ComboboxPrimitive.ComboboxItem>,
  'children'
> & { children?: React.ReactNode }) {
  return (
    <ComboboxPrimitive.ComboboxItem {...props}>
      <ComboboxPrimitive.ComboboxItemText className='truncate'>
        {typeof children === 'string' ? children : () => children}
      </ComboboxPrimitive.ComboboxItemText>
      <ComboboxPrimitive.ComboboxItemIndicator />
    </ComboboxPrimitive.ComboboxItem>
  )
}

export function ComboboxSeparator({
  className,
  ...props
}: React.ComponentProps<typeof ComboboxPrimitive.ComboboxSeparator>) {
  return (
    <ComboboxPrimitive.ComboboxSeparator
      className={cn('pointer-events-none -mx-1 my-1 h-px bg-border', className)}
      {...props}
    />
  )
}

export function ComboboxChips({
  className,
  ...props
}: React.ComponentProps<typeof ComboboxPrimitive.ComboboxChips>) {
  return (
    <ComboboxPrimitive.ComboboxChips
      className={cn(
        'flex min-h-9 flex-wrap items-center gap-1.5 rounded-lg border border-control bg-card px-2 py-1 focus-within:border-ring focus-within:ring-2 focus-within:ring-ring',
        className
      )}
      {...props}
    />
  )
}

export function ComboboxChip({
  className,
  ...props
}: React.ComponentProps<typeof ComboboxPrimitive.ComboboxChip>) {
  return (
    <ComboboxPrimitive.ComboboxChip
      className={cn(
        'inline-flex items-center gap-1 rounded-sm bg-secondary px-1.75 py-0.5 text-xs font-(number:--weight-control) text-secondary-foreground',
        className
      )}
      {...props}
    />
  )
}

export function ComboboxChipRemove({
  className,
  children,
  ...props
}: React.ComponentProps<typeof ComboboxPrimitive.ComboboxChipRemove>) {
  return (
    <ComboboxPrimitive.ComboboxChipRemove
      className={cn(
        'inline-flex size-3.5 items-center justify-center rounded-full text-muted-foreground hover:text-foreground',
        className
      )}
      {...props}
    >
      {children ?? <XIcon className='size-3' aria-hidden='true' />}
    </ComboboxPrimitive.ComboboxChipRemove>
  )
}
