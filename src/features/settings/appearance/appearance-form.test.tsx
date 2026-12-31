import { fontOptions } from '@/config/fonts'
import { clearCookies } from '@/test-utils/cookies'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { userEvent } from 'vitest/browser'
import { getCookie, setCookie } from '@/lib/cookies'
import { showSubmittedData } from '@/lib/show-submitted-data'
import { FontProvider } from '@/context/font-provider'
import { ThemeProvider } from '@/context/theme-provider'
import { ThemeSwitch } from '@/components/theme-switch'
import { AppearanceForm } from './appearance-form'

vi.mock('@/lib/show-submitted-data', () => ({ showSubmittedData: vi.fn() }))

const THEME_COOKIE = 'vite-ui-theme'
const FONT_COOKIE = 'font'
const DARK_QUERY = '(prefers-color-scheme: dark)'

function mockSystemTheme(initial: 'light' | 'dark') {
  let isDark = initial === 'dark'
  const listeners = new Set<(event: MediaQueryListEvent) => void>()

  vi.spyOn(window, 'matchMedia').mockImplementation((query: string) => {
    return {
      get matches() {
        return query === DARK_QUERY ? isDark : false
      },
      media: query,
      onchange: null,
      addEventListener: (_: string, listener: EventListener) =>
        listeners.add(listener),
      removeEventListener: (_: string, listener: EventListener) =>
        listeners.delete(listener),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(),
    } as unknown as MediaQueryList
  })

  return (next: 'light' | 'dark') => {
    isDark = next === 'dark'
    for (const listener of listeners) {
      listener({ matches: isDark, media: DARK_QUERY } as MediaQueryListEvent)
    }
  }
}

async function renderAppearanceForm({ withThemeSwitch = false } = {}) {
  return await render(
    <ThemeProvider>
      <FontProvider>
        {withThemeSwitch && <ThemeSwitch />}
        <AppearanceForm />
      </FontProvider>
    </ThemeProvider>
  )
}

function htmlClasses() {
  return document.documentElement.classList
}

describe('AppearanceForm', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    clearCookies()
    const root = document.documentElement
    root.classList.remove('light', 'dark')
    root.classList.forEach((cls) => {
      if (cls.startsWith('font-')) root.classList.remove(cls)
    })
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('shows the font and the three theme cards, with System checked by default', async () => {
    mockSystemTheme('light')
    const screen = await renderAppearanceForm()

    await expect
      .element(screen.getByRole('combobox', { name: 'Font' }))
      .toHaveTextContent(fontOptions.geist.label)
    await expect
      .element(screen.getByRole('radio', { name: 'Light' }))
      .not.toBeChecked()
    await expect
      .element(screen.getByRole('radio', { name: 'Dark' }))
      .not.toBeChecked()
    await expect
      .element(screen.getByRole('radio', { name: 'System' }))
      .toBeChecked()
  })

  it.each([
    ['inter', 'geist'],
    ['unknown', 'geist'],
    ['system', 'system'],
  ] as const)(
    'resolves the saved font %s to %s without rewriting the cookie',
    async (saved, expected) => {
      mockSystemTheme('light')
      htmlClasses().add('font-manrope', 'font-bold')
      setCookie(FONT_COOKIE, saved)
      const screen = await renderAppearanceForm()

      await expect
        .element(screen.getByRole('combobox', { name: 'Font' }))
        .toHaveTextContent(fontOptions[expected].label)
      expect(htmlClasses().contains(`font-${expected}`)).toBe(true)
      expect(htmlClasses().contains('font-manrope')).toBe(false)
      expect(htmlClasses().contains('font-bold')).toBe(true)
      expect(getCookie(FONT_COOKIE)).toBe(saved)
    }
  )

  it('submits the default system theme and keeps following the OS', async () => {
    const setSystemTheme = mockSystemTheme('dark')
    const screen = await renderAppearanceForm()
    await vi.waitFor(() => expect(htmlClasses().contains('dark')).toBe(true))

    await userEvent.click(
      screen.getByRole('button', { name: 'Update preferences' })
    )

    expect(showSubmittedData).toHaveBeenCalledOnce()
    expect(showSubmittedData).toHaveBeenCalledWith({
      theme: 'system',
      font: 'geist',
    })
    await expect
      .element(screen.getByRole('radio', { name: 'System' }))
      .toHaveAttribute('aria-invalid', 'false')
    expect(htmlClasses().contains('dark')).toBe(true)
    expect(getCookie(THEME_COOKIE)).toBeUndefined()
    expect(getCookie(FONT_COOKIE)).toBeUndefined()

    setSystemTheme('light')

    await vi.waitFor(() => expect(htmlClasses().contains('light')).toBe(true))
    expect(htmlClasses().contains('dark')).toBe(false)
  })

  it('reads its defaults from the theme and font cookies', async () => {
    mockSystemTheme('light')
    setCookie(THEME_COOKIE, 'dark')
    setCookie(FONT_COOKIE, 'manrope')
    const screen = await renderAppearanceForm()

    await expect
      .element(screen.getByRole('combobox', { name: 'Font' }))
      .toHaveTextContent(fontOptions.manrope.label)
    await expect
      .element(screen.getByRole('radio', { name: 'Dark' }))
      .toBeChecked()
    await expect
      .element(screen.getByRole('radio', { name: 'System' }))
      .not.toBeChecked()
  })

  it('applies the picked theme and font on submit, not on pick', async () => {
    mockSystemTheme('light')
    setCookie(THEME_COOKIE, 'light')
    const screen = await renderAppearanceForm()
    await vi.waitFor(() =>
      expect(htmlClasses().contains('font-geist')).toBe(true)
    )

    await userEvent.click(screen.getByRole('combobox', { name: 'Font' }))
    await userEvent.click(
      screen.getByRole('option', { name: fontOptions.manrope.label })
    )
    await userEvent.click(screen.getByRole('radio', { name: 'Dark' }))

    await expect
      .element(screen.getByRole('radio', { name: 'Dark' }))
      .toBeChecked()
    expect(htmlClasses().contains('light')).toBe(true)
    expect(htmlClasses().contains('font-geist')).toBe(true)
    expect(getCookie(THEME_COOKIE)).toBe('light')
    expect(getCookie(FONT_COOKIE)).toBeUndefined()

    await userEvent.click(
      screen.getByRole('button', { name: 'Update preferences' })
    )

    expect(showSubmittedData).toHaveBeenCalledOnce()
    expect(showSubmittedData).toHaveBeenCalledWith({
      theme: 'dark',
      font: 'manrope',
    })
    await vi.waitFor(() => expect(htmlClasses().contains('dark')).toBe(true))
    expect(htmlClasses().contains('light')).toBe(false)
    expect(htmlClasses().contains('font-manrope')).toBe(true)
    expect(htmlClasses().contains('font-geist')).toBe(false)
    expect(getCookie(THEME_COOKIE)).toBe('dark')
    expect(getCookie(FONT_COOKIE)).toBe('manrope')
  })

  it('switches from Dark to System, which the header theme switch shows too', async () => {
    const setSystemTheme = mockSystemTheme('light')
    setCookie(THEME_COOKIE, 'dark')
    const screen = await renderAppearanceForm({ withThemeSwitch: true })
    await vi.waitFor(() => expect(htmlClasses().contains('dark')).toBe(true))

    await userEvent.click(screen.getByRole('radio', { name: 'System' }))
    await userEvent.click(
      screen.getByRole('button', { name: 'Update preferences' })
    )

    expect(showSubmittedData).toHaveBeenCalledWith({
      theme: 'system',
      font: 'geist',
    })
    expect(getCookie(THEME_COOKIE)).toBe('system')
    await vi.waitFor(() => expect(htmlClasses().contains('light')).toBe(true))

    setSystemTheme('dark')
    await vi.waitFor(() => expect(htmlClasses().contains('dark')).toBe(true))

    await userEvent.click(screen.getByRole('button', { name: 'Toggle theme' }))
    const systemItem = screen.getByRole('menuitemradio', { name: 'System' })
    const darkItem = screen.getByRole('menuitemradio', { name: 'Dark' })
    await expect.element(systemItem).toBeVisible()
    await expect.element(systemItem).toHaveAttribute('aria-checked', 'true')
    await expect.element(darkItem).toHaveAttribute('aria-checked', 'false')
  })

  it('syncs an external theme change without losing the unsaved font', async () => {
    mockSystemTheme('light')
    setCookie(THEME_COOKIE, 'light')
    const screen = await renderAppearanceForm({ withThemeSwitch: true })

    await expect
      .element(screen.getByRole('radio', { name: 'Light' }))
      .toBeChecked()

    const font = screen.getByRole('combobox', { name: 'Font' })
    await userEvent.click(font)
    await userEvent.click(
      screen.getByRole('option', { name: fontOptions.manrope.label })
    )
    await userEvent.click(screen.getByRole('button', { name: 'Toggle theme' }))
    await userEvent.click(screen.getByRole('menuitemradio', { name: 'Dark' }))

    await expect
      .element(screen.getByRole('radio', { name: 'Dark' }))
      .toBeChecked()
    await expect.element(font).toHaveTextContent(fontOptions.manrope.label)
    expect(getCookie(FONT_COOKIE)).toBeUndefined()
    await userEvent.click(
      screen.getByRole('button', { name: 'Update preferences' })
    )
    expect(getCookie(FONT_COOKIE)).toBe('manrope')
    expect(getCookie(THEME_COOKIE)).toBe('dark')
  })
})
