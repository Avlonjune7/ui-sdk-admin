import '@/styles/index.css'
import { expect, it } from 'vitest'
import { render } from 'vitest-browser-react'
import { userEvent } from 'vitest/browser'
import { Switch } from './switch'

it.each(['ltr', 'rtl'])('keeps the thumb inset by 2px in %s', async (dir) => {
  const { getByRole } = await render(
    <div dir={dir}>
      <Switch aria-label='Notifications' />
    </div>
  )
  const control = getByRole('switch')
  const track = control.element()
  const thumb = track.querySelector('[data-slot="switch-thumb"]')!
  async function checkPosition(checked: boolean) {
    await expect
      .element(control)
      .toHaveAttribute('aria-checked', String(checked))
    const right = checked === (dir === 'ltr')
    await expect
      .poll(() => {
        const outer = track.getBoundingClientRect()
        const inner = thumb.getBoundingClientRect()
        return [
          inner.top - outer.top,
          outer.bottom - inner.bottom,
          inner.left - outer.left,
          outer.right - inner.right,
        ]
      })
      .toEqual([2, 2, right ? 14 : 2, right ? 2 : 14])
  }
  await checkPosition(false)
  await userEvent.click(control)
  await checkPosition(true)
  await userEvent.keyboard(' ')
  await checkPosition(false)
})

it('leaves a disabled switch unchanged', async () => {
  const { getByRole } = await render(
    <Switch aria-label='Notifications' disabled />
  )
  const control = getByRole('switch')
  await expect.element(control).toBeDisabled()
  control.element().focus()
  await expect.element(control).not.toHaveFocus()
  await expect.element(control).not.toBeChecked()
})
