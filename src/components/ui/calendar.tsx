'use client'

import { type ComponentProps } from 'react'
import {
  Calendar as CalendarRoot,
  CalendarGrid,
  CalendarHeading,
  CalendarMonthSelect,
  CalendarNext,
  CalendarPrevious,
  CalendarYearSelect,
} from '@ui-sdk/react/calendar'

export { CalendarDay } from '@ui-sdk/react/calendar'

export function Calendar({
  months = 1,
  captionLayout = 'label',
  children,
  ...props
}: ComponentProps<typeof CalendarRoot> & {
  captionLayout?: 'label' | 'dropdown'
}) {
  return (
    <CalendarRoot
      months={months}
      showOutsideDays
      weekdayFormat='two-letter'
      {...props}
    >
      {children ?? (
        <>
          <div>
            <CalendarPrevious>{''}</CalendarPrevious>
            {captionLayout === 'dropdown' ? (
              <div className='flex justify-center gap-2'>
                <CalendarHeading className='sr-only' />
                <CalendarMonthSelect aria-label='Month' />
                <CalendarYearSelect aria-label='Year' />
              </div>
            ) : (
              <CalendarHeading />
            )}
            <CalendarNext>{''}</CalendarNext>
          </div>
          <div className='flex flex-col gap-4 md:flex-row md:items-start'>
            {Array.from({ length: months }, (_, offset) => (
              <CalendarGrid key={offset} offset={offset} />
            ))}
          </div>
        </>
      )}
    </CalendarRoot>
  )
}
