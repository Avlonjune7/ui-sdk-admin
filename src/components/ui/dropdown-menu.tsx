'use client'

import * as React from 'react'
import * as MenuPrimitive from '@ui-sdk/react/menu'
import { cn } from '@/lib/utils'

export {
  Menu as DropdownMenu,
  MenuTrigger as DropdownMenuTrigger,
  MenuGroup as DropdownMenuGroup,
  MenuRadioGroup as DropdownMenuRadioGroup,
  MenuShortcut as DropdownMenuShortcut,
  MenuSeparator as DropdownMenuSeparator,
  MenuSub as DropdownMenuSub,
} from '@ui-sdk/react/menu'

export function DropdownMenuContent({
  className,
  ...props
}: React.ComponentProps<typeof MenuPrimitive.MenuContent>) {
  return (
    <MenuPrimitive.MenuContent
      align='start'
      className={cn(
        'max-w-(--available-width) min-w-[min(10rem,var(--available-width))]',
        className
      )}
      {...props}
    />
  )
}

export function DropdownMenuItem({
  className,
  inset,
  variant = 'default',
  ...props
}: React.ComponentProps<typeof MenuPrimitive.MenuItem> & {
  inset?: boolean
  variant?: 'default' | 'destructive'
}) {
  return (
    <MenuPrimitive.MenuItem
      destructive={variant === 'destructive'}
      className={cn(inset && 'ps-8', className)}
      {...props}
    />
  )
}

export function DropdownMenuCheckboxItem({
  children,
  inset,
  value,
  ...props
}: Omit<
  React.ComponentProps<typeof MenuPrimitive.MenuCheckboxItem>,
  'children' | 'value'
> & {
  children?: React.ReactNode
  inset?: boolean
  value?: string
}) {
  const id = React.useId()
  return (
    <MenuPrimitive.MenuCheckboxItem
      value={value ?? id}
      closeOnSelect
      data-inset={inset ? '' : undefined}
      {...props}
    >
      <MenuPrimitive.MenuItemIndicator />
      {children}
    </MenuPrimitive.MenuCheckboxItem>
  )
}

export function DropdownMenuRadioItem({
  children,
  ...props
}: Omit<
  React.ComponentProps<typeof MenuPrimitive.MenuRadioItem>,
  'children'
> & {
  children?: React.ReactNode
}) {
  return (
    <MenuPrimitive.MenuRadioItem closeOnSelect {...props}>
      <MenuPrimitive.MenuItemIndicator />
      {children}
    </MenuPrimitive.MenuRadioItem>
  )
}

export function DropdownMenuLabel({
  className,
  inset,
  ...props
}: React.ComponentProps<typeof MenuPrimitive.MenuGroupLabel> & {
  inset?: boolean
}) {
  return (
    <MenuPrimitive.MenuGroupLabel
      className={cn(inset && 'ps-8', className)}
      {...props}
    />
  )
}

export function DropdownMenuSubTrigger({
  className,
  inset,
  ...props
}: React.ComponentProps<typeof MenuPrimitive.MenuSubTrigger> & {
  inset?: boolean
}) {
  return (
    <MenuPrimitive.MenuSubTrigger
      className={cn(inset && 'ps-8', className)}
      {...props}
    />
  )
}

export function DropdownMenuSubContent({
  className,
  ...props
}: React.ComponentProps<typeof MenuPrimitive.MenuSubContent>) {
  return (
    <MenuPrimitive.MenuSubContent
      align='start'
      alignOffset={-3}
      side='end'
      sideOffset={0}
      className={cn(
        'max-w-(--available-width) min-w-[min(10rem,var(--available-width))]',
        className
      )}
      {...props}
    />
  )
}
