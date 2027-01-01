import { expect, it } from 'vitest'
import { render } from 'vitest-browser-react'
import { userEvent } from 'vitest/browser'
import { Switch } from './switch'

it.each([
  ['ltr', 1, 3, 17],
  ['rtl', 1, 3, 17],
  ['ltr', 1.5, 4, 26],
  ['rtl', 1.5, 4, 26],
] as const)(
  'keeps equal thumb insets in %s at %sx zoom',
  async (dir, zoom, near, far) => {
    const { getByRole } = await render(
      <div dir={dir} style={{ zoom }}>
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
        .toEqual([near, near, right ? far : near, right ? near : far])
    }
    await checkPosition(false)
    await userEvent.click(control)
    await checkPosition(true)
    await userEvent.keyboard(' ')
    await expect.element(control).toHaveFocus()
    await checkPosition(false)
  }
)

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
