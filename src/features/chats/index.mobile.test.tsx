import { createAgent } from '@ui-sdk/react/agent'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { page, userEvent } from 'vitest/browser'
import { Chats } from './index'

const agent = createAgent()

vi.mock('@/components/layout/header', () => ({
  Header: ({ children }: { children: React.ReactNode }) => (
    <header>{children}</header>
  ),
}))
vi.mock('@/components/layout/header-actions', () => ({
  HeaderActions: () => null,
}))

afterEach(async () => {
  await page.viewport(1280, 900)
})

describe('Chats focus order', () => {
  it('keeps the composer reachable beside the inbox on short screens', async () => {
    await page.viewport(844, 320)
    const screen = await render(
      <div className='flex h-svh flex-col pt-16'>
        <Chats />
      </div>
    )
    await screen.getByRole('button', { name: /Alex John/ }).click()
    for (const control of [
      screen.getByRole('textbox', { name: 'Chat Text Box' }),
      screen.getByRole('button', { name: 'Send message' }),
    ]) {
      const element = control.element()
      const { x, y, width, height } = element.getBoundingClientRect()
      expect(
        element.contains(
          document.elementFromPoint(x + width / 2, y + height / 2)
        )
      ).toBe(true)
    }
  })

  it('keeps the mobile composer focused across consecutive messages', async () => {
    await page.viewport(375, 812)
    const screen = await render(<Chats />)
    await screen.getByRole('button', { name: /Alex John/ }).click()
    const input = screen.getByRole('textbox', { name: 'Chat Text Box' })
    const history = screen.getByRole('region', { name: 'Conversation history' })
    await input.click()
    for (const message of ['first note', 'second note']) {
      await userEvent.keyboard(message + '{Enter}')
      await expect.element(input).toHaveValue('')
      await expect.element(input).toHaveFocus()
      expect(history.element().textContent).toContain(message)
    }
  })

  it('clears an empty search and returns focus to the chat filter', async () => {
    await page.viewport(375, 812)
    const screen = await render(<Chats />)
    const search = screen.getByPlaceholder('Search chat...')
    await userEvent.fill(search, 'no matching chat')
    await expect.element(screen.getByText('No chats found.')).toBeVisible()
    const labels = agent
      .snapshot()
      .filter((entry) => !entry.offPage)
      .map((entry) => entry.label)
    expect(labels).toEqual(expect.arrayContaining(['Search', 'Clear search']))
    const result = await agent.act({
      steps: [{ ref: 'Clear search', action: 'press' }],
    })
    expect(result.ok, result.error?.message).toBe(true)
    await expect.element(search).toHaveValue('')
    await expect.element(search).toHaveFocus()
    await expect
      .element(screen.getByRole('button', { name: /Alex John/ }))
      .toBeVisible()
  })

  it('on mobile, hides the list and moves focus to Back and back again', async () => {
    await page.viewport(375, 812)
    const screen = await render(<Chats />)
    const alex = screen.getByRole('button', { name: /Alex John/ })
    const alexButton = alex.element() as HTMLElement

    await userEvent.click(alex)

    const back = screen.getByRole('button', { name: 'Back to conversations' })
    await expect.element(back).toHaveFocus()
    for (const name of ['More options', 'Add attachment', 'Send']) {
      await expect
        .element(screen.getByRole('button', { name, exact: true }))
        .toBeVisible()
    }
    const listButtons = [
      ...document.querySelectorAll<HTMLElement>('section button'),
    ].filter((b) => b.closest('[data-slot="scroll-area"]'))
    expect(listButtons.length).toBeGreaterThan(0)
    for (const button of listButtons) {
      expect(button.checkVisibility()).toBe(false)
    }

    await userEvent.click(back)

    expect(alexButton.checkVisibility()).toBe(true)
    expect(document.activeElement).toBe(alexButton)
  })

  it('returns focus to the list button after the list re-renders it', async () => {
    await page.viewport(1280, 900)
    const screen = await render(<Chats />)
    const search = screen.getByPlaceholder('Search chat...')

    await userEvent.click(screen.getByRole('button', { name: /Alex John/ }))
    await userEvent.fill(search, 'Taylor')
    await userEvent.clear(search)
    await page.viewport(375, 812)
    await userEvent.click(
      screen.getByRole('button', { name: 'Back to conversations' })
    )

    await expect
      .element(screen.getByRole('button', { name: /Alex John/ }))
      .toHaveFocus()
  })

  it('opens a conversation in browsers without checkVisibility', async () => {
    const checkVisibility = Element.prototype.checkVisibility
    // Safari before 17.4 has no Element.checkVisibility.
    // @ts-expect-error removing a built-in for the test
    delete Element.prototype.checkVisibility
    try {
      await page.viewport(375, 812)
      const screen = await render(<Chats />)

      await userEvent.click(screen.getByRole('button', { name: /Alex John/ }))

      await expect
        .element(screen.getByRole('button', { name: 'Back to conversations' }))
        .toHaveFocus()
    } finally {
      Element.prototype.checkVisibility = checkVisibility
    }
  })

  it('on desktop, keeps focus on the clicked conversation', async () => {
    await page.viewport(1280, 900)
    const screen = await render(<Chats />)

    for (const name of [/Alex John/, /Taylor Grande/]) {
      const button = screen.getByRole('button', { name })
      await userEvent.click(button)
      await expect.element(button).toHaveFocus()
    }
  })
})
