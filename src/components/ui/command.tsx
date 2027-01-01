'use client'

import * as React from 'react'
import * as CommandPrimitive from '@ui-sdk/react/command'
import { SearchIcon } from 'lucide-react'
import { cn } from '@/lib/utils'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'

export {
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from '@ui-sdk/react/command'

export function Command({
  className,
  ...props
}: React.ComponentProps<typeof CommandPrimitive.Command>) {
  return (
    <CommandPrimitive.Command className={cn('w-full', className)} {...props} />
  )
}

export function CommandDialog({
  title = 'Command Palette',
  description = 'Search for a command to run...',
  children,
  className,
  showCloseButton = true,
  ...props
}: Omit<React.ComponentProps<typeof Dialog>, 'children'> & {
  title?: string
  description?: string
  className?: string
  showCloseButton?: boolean
  children: React.ReactNode
}) {
  return (
    <Dialog {...props}>
      <DialogContent
        className={cn(
          'p-0',
          showCloseButton &&
            '[&_[data-slot=command-input]]:pe-9 [&>[data-slot=dialog-close]]:top-1',
          className
        )}
        showCloseButton={showCloseButton}
      >
        <DialogHeader className='sr-only'>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <Command className='border-0'>{children}</Command>
      </DialogContent>
    </Dialog>
  )
}

export function CommandInput(
  props: React.ComponentProps<typeof CommandPrimitive.CommandInput>
) {
  return (
    <div>
      <SearchIcon aria-hidden='true' />
      <CommandPrimitive.CommandInput
        aria-label={props.placeholder ?? 'Search'}
        {...props}
      />
    </div>
  )
}

export function CommandEmpty({
  className,
  ...props
}: React.ComponentProps<typeof CommandPrimitive.CommandEmpty>) {
  return (
    <CommandPrimitive.CommandEmpty
      className={cn('not-data-empty:hidden', className)}
      {...props}
    />
  )
}

export function CommandGroup({
  heading,
  children,
  ...props
}: Omit<
  React.ComponentProps<typeof CommandPrimitive.CommandGroup>,
  'children'
> & {
  children?: React.ReactNode
  heading?: React.ReactNode
}) {
  return (
    <CommandPrimitive.CommandGroup {...props}>
      {heading && (
        <CommandPrimitive.CommandGroupLabel>
          {heading}
        </CommandPrimitive.CommandGroupLabel>
      )}
      {children}
    </CommandPrimitive.CommandGroup>
  )
}
