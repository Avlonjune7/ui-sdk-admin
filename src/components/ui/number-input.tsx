import type { ComponentProps } from 'react'
import {
  NumberInputDecrement as Decrement,
  NumberInputIncrement as Increment,
} from '@ui-sdk/react/number-input'

export {
  NumberInput,
  NumberInputControl,
  NumberInputGroup,
  NumberInputScrubArea,
  NumberInputScrubAreaCursor,
  createNumberInputController,
} from '@ui-sdk/react/number-input'

export function NumberInputDecrement(props: ComponentProps<typeof Decrement>) {
  return <Decrement aria-label='Decrease' {...props} />
}

export function NumberInputIncrement(props: ComponentProps<typeof Increment>) {
  return <Increment aria-label='Increase' {...props} />
}
