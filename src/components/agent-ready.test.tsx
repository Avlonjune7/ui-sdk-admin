import { createAgent } from '@ui-sdk/react/agent'
import { clearCookies } from '@/test-utils/cookies'
import { beforeEach, describe, expect, it } from 'vitest'
import { render } from 'vitest-browser-react'
import { DirectionProvider } from '@/context/direction-provider'
import { FontProvider } from '@/context/font-provider'
import { LayoutProvider } from '@/context/layout-provider'
import { ThemeProvider } from '@/context/theme-provider'
import { SidebarProvider } from '@/components/ui/sidebar'
import { ConfigDrawer } from './config-drawer'

const agent = createAgent()

describe('UI SDK Agent Bridge', () => {
  beforeEach(() => {
    clearCookies()
    document.documentElement.classList.remove('light', 'dark')
    document.documentElement.removeAttribute('dir')
  })

  it('discovers named controls and drives theme and direction via agent.act', async () => {
    await render(
      <DirectionProvider>
        <ThemeProvider>
          <LayoutProvider>
            <SidebarProvider defaultOpen>
              <FontProvider>
                <ConfigDrawer />
              </FontProvider>
            </SidebarProvider>
          </LayoutProvider>
        </ThemeProvider>
      </DirectionProvider>
    )

    const initialComponents = agent
      .snapshot()
      .filter(
        (entry) =>
          !entry.offPage &&
          entry.component !== 'more' &&
          entry.component !== 'closed'
      )

    for (const entry of initialComponents) {
      expect(
        entry.label,
        `${entry.component} ${entry.ref} has no name`
      ).toBeTruthy()
    }

    const openResult = await agent.act({
      steps: [{ ref: 'Open theme settings', action: 'press' }],
    })
    expect(openResult.ok, openResult.error?.message).toBe(true)

    const openComponents = agent
      .snapshot()
      .filter(
        (entry) =>
          !entry.offPage &&
          entry.component !== 'more' &&
          entry.component !== 'closed'
      )

    for (const entry of openComponents) {
      expect(
        entry.label,
        `${entry.component} ${entry.ref} has no name`
      ).toBeTruthy()
    }

    const actResult = await agent.act({
      steps: [
        { ref: 'Select theme preference', action: 'setValue', args: ['dark'] },
        { ref: 'Select site direction', action: 'setValue', args: ['rtl'] },
      ],
    })
    expect(actResult.ok, actResult.error?.message).toBe(true)
    expect(document.documentElement.classList.contains('dark')).toBe(true)
    expect(document.documentElement.getAttribute('dir')).toBe('rtl')
  })
})
