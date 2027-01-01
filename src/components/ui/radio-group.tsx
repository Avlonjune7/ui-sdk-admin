import type { ComponentProps } from 'react'
import { Radio, RadioIndicator } from '@ui-sdk/react/radio'

export { RadioGroup } from '@ui-sdk/react/radio'

export function RadioGroupItem(props: ComponentProps<typeof Radio>) {
  return (
    <Radio {...props}>
      <RadioIndicator />
    </Radio>
  )
}
