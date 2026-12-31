import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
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
  it('disables whole presets outside the calendar bounds and accepts inclusive dates', async () => {
    const onChange = vi.fn()
    const screen = await render(
      <DateRangePicker
        value={undefined}
        onChange={onChange}
        anchorDate={new Date(2026, 9, 31, 18)}
        min='2026-10-25'
        max='2026-10-31'
      />
    )
    await userEvent.click(
      screen.getByRole('button', { name: 'Filter by date range' })
    )
    for (const name of ['Last 30 days', 'Last 90 days', 'Year to date']) {
      await expect.element(screen.getByRole('button', { name })).toBeDisabled()
    }
    await userEvent.click(screen.getByRole('button', { name: 'Last 7 days' }))
    expect(onChange).toHaveBeenCalledExactlyOnceWith({
      from: new Date(2026, 9, 25),
      to: new Date(2026, 9, 31),
    })
  })

  it('disables presets ending after max without blocking valid calendar dates', async () => {
    const onChange = vi.fn()
    const screen = await render(
      <DateRangePicker
        value={undefined}
        onChange={onChange}
        anchorDate={new Date(2026, 9, 31)}
        max='2026-10-30'
        months={1}
      />
    )
    await userEvent.click(
      screen.getByRole('button', { name: 'Filter by date range' })
    )
    await expect
      .element(screen.getByRole('button', { name: 'Last 7 days' }))
      .toBeDisabled()
    await userEvent.click(
      screen.getByRole('gridcell', { name: /October 26, 2026/ })
    )
    await userEvent.click(
      screen.getByRole('gridcell', { name: /October 30, 2026/ })
    )
    expect(onChange).toHaveBeenCalledExactlyOnceWith({
      from: new Date(2026, 9, 26),
      to: new Date(2026, 9, 30),
    })
  })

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
