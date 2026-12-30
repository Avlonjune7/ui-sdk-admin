'use client'

import * as React from 'react'
import {
  Radio,
  RadioGroup as RadioGroupPrimitive,
  RadioIndicator,
} from '@ui-sdk/react/radio'
import { CircleIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

function RadioGroup({
  className,
  ...props
}: React.ComponentProps<typeof RadioGroupPrimitive>) {
  return (
    <RadioGroupPrimitive className={cn('grid gap-3', className)} {...props} />
  )
}

function RadioGroupItem({
  className,
  ...props
}: React.ComponentProps<typeof Radio>) {
  return (
    <Radio
      className={cn(
        'aspect-square size-4 shrink-0 rounded-full border border-control bg-card text-primary transition-[color,box-shadow] outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive data-disabled:cursor-not-allowed data-disabled:opacity-50',
        className
      )}
      {...props}
    >
      <RadioIndicator className='relative flex items-center justify-center'>
        <CircleIcon className='absolute top-1/2 left-1/2 size-2 -translate-x-1/2 -translate-y-1/2 fill-primary' />
      </RadioIndicator>
    </Radio>
  )
}

export { RadioGroup, RadioGroupItem }
