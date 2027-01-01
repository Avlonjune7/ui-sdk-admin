'use client'

import { type ComponentProps } from 'react'
import {
  SegmentedControl as Root,
  SegmentedControlIndicator,
} from '@ui-sdk/react/segmented-control'

export {
  SegmentedControlIndicator,
  SegmentedControlItem,
  createSegmentedControlController,
} from '@ui-sdk/react/segmented-control'

export function SegmentedControl({
  children,
  withIndicator = true,
  ...props
}: ComponentProps<typeof Root> & { withIndicator?: boolean }) {
  return (
    <Root {...props}>
      {(state) => (
        <>
          {withIndicator && (
            <SegmentedControlIndicator className='not-data-[visible]:hidden' />
          )}
          {typeof children === 'function' ? children(state) : children}
        </>
      )}
    </Root>
  )
}
