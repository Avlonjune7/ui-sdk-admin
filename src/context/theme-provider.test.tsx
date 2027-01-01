import { mockSystemTheme } from '@/test-utils/theme'
import { describe, expect, it } from 'vitest'
import { render } from 'vitest-browser-react'
import { userEvent } from 'vitest/browser'
import { setCookie } from '@/lib/cookies'
import { ThemeProvider, useTheme } from './theme-provider'

const THEME_STORAGE_KEY = 'theme-provider-test-theme'

function ResolvedThemeProbe() {
  const { resolvedTheme, setTheme } = useTheme()
  return (
    <>
      <span data-testid='resolved-theme'>{resolvedTheme}</span>
      <button type='button' onClick={() => setTheme('system')}>
        Use system
      </button>
    </>
  )
}

async function renderProvider(defaultTheme: 'light' | 'dark' | 'system') {
  return await render(
    <ThemeProvider defaultTheme={defaultTheme} storageKey={THEME_STORAGE_KEY}>
      <ResolvedThemeProbe />
    </ThemeProvider>
  )
}

describe('ThemeProvider', () => {
  it.each([
    ['light', 'dark'],
    ['dark', 'light'],
  ] as const)(
    'follows the OS from %s to %s without a ThemeSwitch',
    async (from, to) => {
      const { setSystemTheme, expectTheme } = mockSystemTheme(
        from,
        THEME_STORAGE_KEY
      )
      const screen = await renderProvider('system')
      await expectTheme(from)

      setSystemTheme(to)

      await expect
        .element(screen.getByTestId('resolved-theme'))
        .toHaveTextContent(to)
      await expectTheme(to)
    }
  )

  it('ignores OS changes when the theme is light', async () => {
    const { setSystemTheme, expectTheme } = mockSystemTheme(
      'light',
      THEME_STORAGE_KEY
    )
    const screen = await renderProvider('light')
    await expectTheme('light')

    setSystemTheme('dark')
    // Let React process the change before asserting nothing moved.
    await new Promise((resolve) => setTimeout(resolve, 50))

    await expect
      .element(screen.getByTestId('resolved-theme'))
      .toHaveTextContent('light')
    await expectTheme('light')

    await userEvent.click(screen.getByRole('button', { name: 'Use system' }))

    await expect
      .element(screen.getByTestId('resolved-theme'))
      .toHaveTextContent('dark')
    await expectTheme('dark')
  })

  it('falls back to the light theme-color for an unknown cookie value', async () => {
    const { expectTheme } = mockSystemTheme('dark', THEME_STORAGE_KEY)
    setCookie(THEME_STORAGE_KEY, 'unknown')

    await renderProvider('system')

    await expectTheme('light')
  })
})
