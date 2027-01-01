import { expect, onTestFinished, vi } from 'vitest'
import { clearCookies } from './cookies'

type Scheme = 'light' | 'dark'

export function mockSystemTheme(initial: Scheme, storageKey: string) {
  clearCookies(storageKey)
  const root = document.documentElement
  const originalClass = root.className
  root.classList.remove('light', 'dark')
  const meta = document.createElement('meta')
  meta.name = 'theme-color'
  document.head.prepend(meta)

  const query = '(prefers-color-scheme: dark)'
  const matchMedia = window.matchMedia.bind(window)
  const media = matchMedia(query)
  const matches = vi
    .spyOn(media, 'matches', 'get')
    .mockReturnValue(initial === 'dark')
  vi.spyOn(window, 'matchMedia').mockImplementation((q) =>
    q === query ? media : matchMedia(q)
  )
  onTestFinished(() => {
    vi.restoreAllMocks()
    meta.remove()
    root.className = originalClass
    clearCookies(storageKey)
  })

  function setSystemTheme(next: Scheme) {
    matches.mockReturnValue(next === 'dark')
    media.dispatchEvent(
      new MediaQueryListEvent('change', {
        matches: media.matches,
        media: query,
      })
    )
  }

  function expectTheme(theme: Scheme) {
    return vi.waitFor(() => {
      expect(root.classList.contains(theme)).toBe(true)
      expect(root.classList.contains(theme === 'dark' ? 'light' : 'dark')).toBe(
        false
      )
      const color = getComputedStyle(root)
        .getPropertyValue('--background')
        .trim()
      expect(color).not.toBe('')
      expect(meta.content).toBe(color)
    })
  }

  return { meta, setSystemTheme, expectTheme }
}

export function themeRadius(className = 'rounded-lg') {
  const sample = document.createElement('span')
  sample.className = className
  document.body.append(sample)
  const radius = getComputedStyle(sample).borderRadius
  sample.remove()
  return radius
}
