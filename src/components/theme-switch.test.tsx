import { mockSystemTheme } from '@/test-utils/theme'
import { describe, expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { userEvent } from 'vitest/browser'
import { getCookie } from '@/lib/cookies'
import { ThemeProvider } from '@/context/theme-provider'
import { ThemeSwitch } from './theme-switch'

const THEME_STORAGE_KEY = 'theme-switch-test-theme'

async function renderThemeSwitch(defaultTheme: 'light' | 'dark' | 'system') {
  return await render(
    <ThemeProvider defaultTheme={defaultTheme} storageKey={THEME_STORAGE_KEY}>
      <ThemeSwitch />
    </ThemeProvider>
  )
}

describe('ThemeSwitch', () => {
  it('sets the dark theme-color when the OS is dark', async () => {
    const { expectTheme } = mockSystemTheme('dark', THEME_STORAGE_KEY)
    await renderThemeSwitch('system')
    await expectTheme('dark')
  })

  it.each([
    ['system', 'light'],
    ['light', 'system'],
  ] as const)(
    'does not rewrite theme-color when switching from %s to %s on a light OS',
    async (from, to) => {
      const { meta, expectTheme } = mockSystemTheme('light', THEME_STORAGE_KEY)
      const write = vi.spyOn(meta, 'content', 'set')
      const screen = await renderThemeSwitch(from)
      await expectTheme('light')
      expect(write).toHaveBeenCalled()
      write.mockClear()

      await userEvent.click(
        screen.getByRole('button', { name: /toggle theme/i })
      )
      await userEvent.click(
        screen.getByRole('menuitemradio', {
          name: new RegExp('^' + to + '$', 'i'),
        })
      )

      await vi.waitFor(() => expect(getCookie(THEME_STORAGE_KEY)).toBe(to))
      await expectTheme('light')
      expect(write).not.toHaveBeenCalled()
    }
  )
})
