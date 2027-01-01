import type { ComponentProps } from 'react'
import {
  CheckboxIndicator,
  Checkbox as CheckboxPrimitive,
} from '@ui-sdk/react/checkbox'
import { cn } from '@/lib/utils'

export { CheckboxGroup } from '@ui-sdk/react/checkbox'

export function Checkbox({
  className,
  ...props
}: ComponentProps<typeof CheckboxPrimitive>) {
  return (
    <CheckboxPrimitive className={cn('in-[table]:flex', className)} {...props}>
      <CheckboxIndicator />
    </CheckboxPrimitive>
  )
}
