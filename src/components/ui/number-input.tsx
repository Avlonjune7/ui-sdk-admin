'use client'

import * as React from 'react'
import * as NumberInputPrimitive from '@ui-sdk/react/number-input'
import { MinusIcon, PlusIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

const createNumberInputController =
  NumberInputPrimitive.createNumberInputController
const NumberInputScrubArea = NumberInputPrimitive.NumberInputScrubArea
const NumberInputScrubAreaCursor =
  NumberInputPrimitive.NumberInputScrubAreaCursor

function NumberInput({
  className,
  ...props
}: React.ComponentProps<typeof NumberInputPrimitive.NumberInput>) {
  return (
    <NumberInputPrimitive.NumberInput
      className={cn('flex flex-col gap-1.5', className)}
      {...props}
    />
  )
}

function NumberInputGroup({
  className,
  ...props
}: React.ComponentProps<typeof NumberInputPrimitive.NumberInputGroup>) {
  return (
    <NumberInputPrimitive.NumberInputGroup
      className={cn(
        'flex h-9 w-full items-center overflow-hidden rounded-md border border-input bg-card transition-[color,box-shadow] focus-within:border-ring focus-within:ring-2 focus-within:ring-ring data-disabled:cursor-not-allowed data-disabled:opacity-50',
        className
      )}
      {...props}
    />
  )
}

function NumberInputControl({
  className,
  ...props
}: React.ComponentProps<typeof NumberInputPrimitive.NumberInputControl>) {
  return (
    <NumberInputPrimitive.NumberInputControl
      className={cn(
        'h-full w-full min-w-0 flex-1 bg-transparent px-3 py-1 text-center text-base tabular-nums outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed md:text-sm',
        className
      )}
      {...props}
    />
  )
}

function NumberInputDecrement({
  className,
  children,
  'aria-label': ariaLabel = 'Decrease',
  ...props
}: React.ComponentProps<typeof NumberInputPrimitive.NumberInputDecrement>) {
  return (
    <NumberInputPrimitive.NumberInputDecrement
      aria-label={ariaLabel}
      className={cn(
        'flex h-full w-9 shrink-0 items-center justify-center border-e border-input text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground disabled:pointer-events-none disabled:opacity-50 data-disabled:pointer-events-none data-disabled:opacity-50',
        className
      )}
      {...props}
    >
      {children ?? <MinusIcon className='size-4' aria-hidden='true' />}
    </NumberInputPrimitive.NumberInputDecrement>
  )
}

function NumberInputIncrement({
  className,
  children,
  'aria-label': ariaLabel = 'Increase',
  ...props
}: React.ComponentProps<typeof NumberInputPrimitive.NumberInputIncrement>) {
  return (
    <NumberInputPrimitive.NumberInputIncrement
      aria-label={ariaLabel}
      className={cn(
        'flex h-full w-9 shrink-0 items-center justify-center border-s border-input text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground disabled:pointer-events-none disabled:opacity-50 data-disabled:pointer-events-none data-disabled:opacity-50',
        className
      )}
      {...props}
    >
      {children ?? <PlusIcon className='size-4' aria-hidden='true' />}
    </NumberInputPrimitive.NumberInputIncrement>
  )
}

export {
  NumberInput,
  NumberInputControl,
  NumberInputDecrement,
  NumberInputGroup,
  NumberInputIncrement,
  NumberInputScrubArea,
  NumberInputScrubAreaCursor,
  createNumberInputController,
}
