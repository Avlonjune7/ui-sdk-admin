'use client'

import * as React from 'react'
import {
  CheckboxIndicator,
  Checkbox as CheckboxPrimitive,
} from '@ui-sdk/react/checkbox'
import { CheckIcon, MinusIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

function Checkbox({
  className,
  ...props
}: React.ComponentProps<typeof CheckboxPrimitive>) {
  return (
    <CheckboxPrimitive
      className={cn(
        'peer relative flex size-4 shrink-0 items-center justify-center rounded-sm border border-control bg-card transition-shadow outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive data-[indeterminate]:border-primary data-[indeterminate]:bg-primary data-[indeterminate]:text-primary-foreground data-checked:border-primary data-checked:bg-primary data-checked:text-primary-foreground data-disabled:cursor-not-allowed data-disabled:opacity-50',
        className
      )}
      {...props}
    >
      <CheckboxIndicator className='flex items-center justify-center text-current transition-none'>
        {(state) =>
          state.indeterminate ? (
            <MinusIcon className='size-3.5' />
          ) : (
            <CheckIcon className='size-3.5' />
          )
        }
      </CheckboxIndicator>
    </CheckboxPrimitive>
  )
}

export { Checkbox }
export { CheckboxGroup } from '@ui-sdk/react/checkbox'
