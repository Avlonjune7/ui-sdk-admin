import { useState } from 'react'
import { describe, expect, it } from 'vitest'
import { render } from 'vitest-browser-react'
import { userEvent } from 'vitest/browser'
import { DateRangePicker, type DateRange } from './date-range-picker'

function TestDateRangePicker({ initial }: { initial?: DateRange }) {
  const [range, setRange] = useState<DateRange | undefined>(initial)
  return (
    <DateRangePicker
      value={range}
      onChange={setRange}
      anchorDate={new Date(2026, 9, 31)}
    />
  )
}

describe('DateRangePicker', () => {
  it('applies a quick range preset and closes the popover', async () => {
    const screen = await render(<TestDateRangePicker />)
    const trigger = screen.getByRole('button', {
      name: 'Filter by date range',
    })

    await userEvent.click(trigger)
    await userEvent.click(screen.getByRole('button', { name: 'Last 7 days' }))

    await expect
      .element(screen.getByRole('button', { name: 'Last 7 days' }))
      .not.toBeInTheDocument()
    await expect
      .element(trigger)
      .toHaveTextContent('Oct 25, 2026 – Oct 31, 2026')
  })

  it('picks a custom start and end date across the calendar grid', async () => {
    const screen = await render(<TestDateRangePicker />)
    const trigger = screen.getByRole('button', {
      name: 'Filter by date range',
    })

    await userEvent.click(trigger)
    const october = screen.getByRole('grid', { name: /Oct 2026|October 2026/ })
    await userEvent.click(
      october.getByRole('gridcell', { name: /October 10, 2026/ })
    )
    await userEvent.click(
      october.getByRole('gridcell', { name: /October 15, 2026/ })
    )

    await expect
      .element(trigger)
      .toHaveTextContent('Oct 10, 2026 – Oct 15, 2026')
  })
})
