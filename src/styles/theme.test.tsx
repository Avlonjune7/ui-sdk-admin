import { describe, expect, it } from 'vitest'
import { render } from 'vitest-browser-react'
import { Badge } from '@/components/ui/badge'
import { Calendar } from '@/components/ui/calendar'
import { callTypes } from '@/features/users/data/data'
import './index.css'

function luminance(color: string) {
  expect(color).toMatch(/^rgb\(\d+, \d+, \d+\)$/)
  const [r, g, b] = color.match(/\d+/g)!.map((channel) => {
    const value = Number(channel) / 255
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

describe('Rendered theme', () => {
  it.each(['light', 'dark'])(
    'keeps all user status labels legible in %s mode',
    async (theme) => {
      const screen = await render(
        <div className={theme}>
          {Array.from(callTypes, ([status, className]) => (
            <Badge key={status} variant='outline' className={className}>
              {status}
            </Badge>
          ))}
        </div>
      )

      for (const status of callTypes.keys()) {
        const { color, backgroundColor } = getComputedStyle(
          screen.getByText(status, { exact: true }).element()
        )
        const a = luminance(color)
        const b = luminance(backgroundColor)
        expect(
          (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05),
          status
        ).toBeGreaterThanOrEqual(4.5)
      }
    }
  )

  it.each(['ltr', 'rtl'])(
    'preserves the continuous calendar range in %s',
    async (dir) => {
      const screen = await render(
        <div dir={dir}>
          <Calendar
            mode='range'
            defaultMonth='2026-10'
            defaultValue={['2026-10-12', '2026-10-14']}
          />
        </div>
      )
      const grid = screen.getByRole('grid').element()
      const day = (part: string) =>
        getComputedStyle(grid.querySelector(`span[data-range-${part}="true"]`)!)
      const start = day('start')
      const middle = day('middle')
      const end = day('end')
      expect(start.borderRadius).toBe('6px')
      expect(end.borderRadius).toBe('6px')
      expect(middle.borderRadius).toBe('0px')
      expect(middle.backgroundColor).not.toBe('rgba(0, 0, 0, 0)')
      expect(start.backgroundColor).toBe(end.backgroundColor)
      expect(start.backgroundColor).not.toBe(middle.backgroundColor)
    }
  )
})
