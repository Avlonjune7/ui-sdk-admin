import { themeRadius } from '@/test-utils/theme'
import { describe, expect, it } from 'vitest'
import { render } from 'vitest-browser-react'
import { Checkbox } from './checkbox'

describe('Checkbox', () => {
  it('renders as a square with half the control radius', async () => {
    const { getByRole } = await render(<Checkbox aria-label='Accept' />)

    const checkbox = getByRole('checkbox', { name: 'Accept' }).element()
    const style = getComputedStyle(checkbox)

    expect(style.width).toBe('16px')
    expect(style.height).toBe('16px')
    expect(parseFloat(style.borderRadius)).toBe(parseFloat(themeRadius()) / 2)
  })
})
