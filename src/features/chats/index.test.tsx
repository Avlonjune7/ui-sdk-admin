import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { page, userEvent } from 'vitest/browser'
import { Chats } from './index'

vi.mock('@/components/layout/header', () => ({
  Header: ({ children }: { children: React.ReactNode }) => (
    <header>{children}</header>
  ),
}))
vi.mock('@/components/layout/header-actions', () => ({
  HeaderActions: () => null,
}))

beforeEach(async () => {
  await page.viewport(1280, 900)
})

describe('Chats icon buttons', () => {
  it('names the new message button', async () => {
    const screen = await render(<Chats />)

    await expect
      .element(screen.getByRole('button', { name: 'New message' }))
      .toBeInTheDocument()
  })

  it('names the conversation header and composer buttons', async () => {
    const screen = await render(<Chats />)

    await userEvent.click(screen.getByRole('button', { name: /Alex John/ }))

    for (const name of [
      'Start video call',
      'Start voice call',
      'More options',
      'Add attachment',
      'Attach image',
      'Attach file',
      'Send message',
    ]) {
      await expect
        .element(screen.getByRole('button', { name, exact: true }))
        .toBeVisible()
    }
  })

  it('names the remove button on a picked person in New message', async () => {
    const screen = await render(<Chats />)

    await userEvent.click(screen.getByRole('button', { name: 'New message' }))
    await userEvent.click(screen.getByRole('option', { name: /Alex John/ }))

    await expect
      .element(screen.getByRole('button', { name: 'Remove Alex John' }))
      .toBeInTheDocument()
  })
})

function trackSubmits() {
  const prevented: boolean[] = []
  // Runs after React's root listener, so it sees whether the app prevented the submit.
  const onSubmit = (e: Event) => {
    prevented.push(e.defaultPrevented)
    e.preventDefault()
  }
  window.addEventListener('submit', onSubmit)
  return {
    prevented,
    stop: () => window.removeEventListener('submit', onSubmit),
  }
}

describe('Chats page semantics', () => {
  it('centers inbox avatars even when message previews wrap', async () => {
    const screen = await render(<Chats />)
    for (const name of [/Alex John/, /Taylor Grande/]) {
      const row = screen.getByRole('button', { name }).element()
      const avatar = row
        .querySelector('[data-slot="avatar"]')!
        .getBoundingClientRect()
      const bounds = row.getBoundingClientRect()
      expect(avatar.top - bounds.top).toBeCloseTo(
        bounds.bottom - avatar.bottom,
        0
      )
    }
  })

  it('has one h1, with the empty state heading as an h2', async () => {
    const screen = await render(<Chats />)

    await expect
      .element(screen.getByRole('heading', { level: 2, name: 'Your messages' }))
      .toBeInTheDocument()
    expect(document.querySelectorAll('h1')).toHaveLength(1)
  })

  it('keeps the draft when switching chats and sends only to the active conversation', async () => {
    const screen = await render(<Chats />)
    const alex = screen.getByRole('button', { name: /Alex John/ })
    const taylor = screen.getByRole('button', { name: /Taylor Grande/ })
    const input = screen.getByRole('textbox', { name: 'Chat Text Box' })
    const history = screen.getByRole('region', { name: 'Conversation history' })

    await userEvent.click(alex)
    await userEvent.fill(input, '  hello Taylor  ')
    await userEvent.click(taylor)
    await expect.element(input).toHaveValue('  hello Taylor  ')
    await userEvent.click(
      screen.getByRole('button', { name: 'Send message', exact: true })
    )
    await expect.element(input).toHaveValue('')
    expect(history.element().textContent).toContain('hello Taylor')
    expect(taylor.element().textContent).toMatch(/You: hello Taylor$/)

    await userEvent.click(alex)
    expect(history.element().textContent).not.toContain('hello Taylor')
  })

  it.each([
    { width: 1280, name: 'Send message' },
    { width: 375, name: 'Send' },
  ])(
    'prevents navigation on Enter and $name at $width px',
    async ({ width, name }) => {
      await page.viewport(width, 900)
      const screen = await render(<Chats />)
      await userEvent.click(screen.getByRole('button', { name: /Alex John/ }))
      const submits = trackSubmits()

      try {
        await userEvent.type(
          screen.getByRole('textbox', { name: 'Chat Text Box' }),
          'hi{Enter}'
        )
        const input = screen.getByRole('textbox', { name: 'Chat Text Box' })
        await expect.element(input).toHaveValue('')
        await userEvent.fill(input, 'second message')
        await userEvent.click(screen.getByRole('button', { name, exact: true }))
        await expect.element(input).toHaveValue('')
        const history = screen.getByRole('region', {
          name: 'Conversation history',
        })
        expect(history.element().textContent).toContain('second message')
      } finally {
        submits.stop()
      }

      expect(submits.prevented).toEqual([true, true])
    }
  )

  it('makes the remove button on a picked person a plain button', async () => {
    const screen = await render(<Chats />)

    await userEvent.click(screen.getByRole('button', { name: 'New message' }))
    await userEvent.click(screen.getByRole('option', { name: /Alex John/ }))

    await expect
      .element(screen.getByRole('button', { name: 'Remove Alex John' }))
      .toHaveAttribute('type', 'button')
  })
})

describe('New message focus after removing a picked person', () => {
  it('moves focus to the next, then the previous remove button, then the search box', async () => {
    const screen = await render(<Chats />)

    await userEvent.click(screen.getByRole('button', { name: 'New message' }))
    for (const name of ['Alex John', 'Taylor Grande', 'John Doe']) {
      await userEvent.click(
        screen.getByRole('option', { name: new RegExp(name) })
      )
    }

    const removeButton = (name: string) =>
      screen.getByRole('button', { name: `Remove ${name}` })

    removeButton('Taylor Grande').element().focus()
    await userEvent.keyboard('{Enter}')
    await expect.element(removeButton('Taylor Grande')).not.toBeInTheDocument()
    await expect.element(removeButton('John Doe')).toHaveFocus()

    await userEvent.keyboard('{Enter}')
    await expect.element(removeButton('John Doe')).not.toBeInTheDocument()
    await expect.element(removeButton('Alex John')).toHaveFocus()

    await userEvent.keyboard('{Enter}')
    await expect.element(removeButton('Alex John')).not.toBeInTheDocument()
    await expect
      .element(screen.getByPlaceholder('Search people...'))
      .toHaveFocus()
  })
})
