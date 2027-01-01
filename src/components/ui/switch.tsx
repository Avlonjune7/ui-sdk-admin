import { type ComponentProps } from 'react'
import { Switch as SwitchPrimitive, SwitchThumb } from '@ui-sdk/react/switch'
import { cn } from '@/lib/utils'

// Let the rounded device-pixel border contribute to height at fractional zoom.
export function Switch({
  className,
  ...props
}: ComponentProps<typeof SwitchPrimitive>) {
  return (
    <SwitchPrimitive className={cn('h-auto', className)} {...props}>
      <SwitchThumb />
    </SwitchPrimitive>
  )
}
