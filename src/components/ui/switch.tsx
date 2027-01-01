'use client'

import * as React from 'react'
import { Switch as SwitchPrimitive, SwitchThumb } from '@ui-sdk/react/switch'
import { cn } from '@/lib/utils'

function Switch({
  className,
  ...props
}: React.ComponentProps<typeof SwitchPrimitive>) {
  return (
    <SwitchPrimitive
      className={cn(
        'peer inline-flex h-5 w-8 shrink-0 items-center rounded-full border-0 p-0.5 transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 data-checked:bg-primary data-unchecked:bg-control data-disabled:cursor-not-allowed data-disabled:opacity-50',
        className
      )}
      {...props}
    >
      <SwitchThumb className='pointer-events-none block size-4 rounded-full bg-card ring-0 transition-transform data-checked:translate-x-3 rtl:data-checked:-translate-x-3 dark:data-checked:bg-primary-foreground data-unchecked:translate-x-0 dark:data-unchecked:bg-foreground' />
    </SwitchPrimitive>
  )
}

export { Switch }
