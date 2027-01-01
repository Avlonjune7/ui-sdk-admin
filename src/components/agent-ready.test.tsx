import { createAgent } from '@ui-sdk/react/agent'
import { clearCookies } from '@/test-utils/cookies'
import { afterEach, expect, it } from 'vitest'
import { render } from 'vitest-browser-react'
import { ThemeProvider } from '@/context/theme-provider'
import { ThemeSwitch } from './theme-switch'

afterEach(() => {
  clearCookies('vite-ui-theme')
  document.documentElement.classList.remove('light', 'dark')
})

it('exposes the theme menu and named choices to the UI SDK Agent Bridge', async () => {
  const agent = createAgent()
  await render(
    <ThemeProvider defaultTheme='light'>
      <ThemeSwitch />
    </ThemeProvider>
  )
  const opened = await agent.act({
    steps: [{ ref: 'Toggle theme', action: 'press' }],
  })
  expect(opened.ok, opened.error?.message).toBe(true)
  for (const entry of agent.snapshot()) {
    if (
      !entry.offPage &&
      entry.component !== 'more' &&
      entry.component !== 'closed'
    ) {
      expect(
        entry.label,
        `${entry.component} ${entry.ref} has no name`
      ).toBeTruthy()
    }
  }
  const selected = await agent.act({
    steps: [{ ref: 'Dark', action: 'press' }],
  })
  expect(selected.ok, selected.error?.message).toBe(true)
  await expect.element(document.documentElement).toHaveClass('dark')
})
