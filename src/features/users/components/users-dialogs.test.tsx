import { createAgent } from '@ui-sdk/react/agent'
import { describe, expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { userEvent } from 'vitest/browser'
import { type User } from '../data/schema'
import { UsersDialogs } from './users-dialogs'
import { UsersProvider, useUsers } from './users-provider'

vi.mock('@/lib/show-submitted-data', () => ({ showSubmittedData: vi.fn() }))

const SAMPLE_USER: User = {
  id: 'usr-101',
  firstName: 'Ada',
  lastName: 'Lovelace',
  username: 'ada_lovelace',
  email: 'ada@analytical.engine',
  phoneNumber: '+1-555-0101',
  status: 'active',
  role: 'admin',
  createdAt: new Date('2026-01-10T00:00:00.000Z'),
  updatedAt: new Date('2026-02-15T00:00:00.000Z'),
}

let approveDestructive = false
const agent = createAgent({
  allow: (step) => !step.confirm || approveDestructive,
})

function DialogControls() {
  const { setOpen, setCurrentRow } = useUsers()
  return (
    <div>
      <button
        type='button'
        onClick={() => {
          setCurrentRow(SAMPLE_USER)
          setOpen('edit')
        }}
      >
        Edit Ada
      </button>
      <button
        type='button'
        onClick={() => {
          setCurrentRow(SAMPLE_USER)
          setOpen('delete')
        }}
      >
        Remove Ada
      </button>
    </div>
  )
}

describe('UsersDialogs lifecycle & agent safety', () => {
  it('keeps currentRow mounted when closed and reopened within 500ms', async () => {
    const screen = await render(
      <UsersProvider>
        <DialogControls />
        <UsersDialogs />
      </UsersProvider>
    )

    await userEvent.click(screen.getByRole('button', { name: 'Edit Ada' }))
    await expect
      .element(screen.getByRole('heading', { name: 'Edit User' }))
      .toBeVisible()

    await userEvent.keyboard('{Escape}')
    await new Promise((resolve) => setTimeout(resolve, 60))

    await userEvent.click(screen.getByRole('button', { name: 'Edit Ada' }))
    await new Promise((resolve) => setTimeout(resolve, 550))

    await expect
      .element(screen.getByRole('heading', { name: 'Edit User' }))
      .toBeVisible()
    await expect
      .element(screen.getByRole('textbox', { name: 'Username' }))
      .toHaveValue('ada_lovelace')
  })

  it('requires person confirmation via data-agent-confirm before agent can press destructive Delete', async () => {
    approveDestructive = false
    const screen = await render(
      <UsersProvider>
        <DialogControls />
        <UsersDialogs />
      </UsersProvider>
    )

    await userEvent.click(screen.getByRole('button', { name: 'Remove Ada' }))
    await userEvent.fill(
      screen.getByPlaceholder('Enter username to confirm deletion.'),
      'ada_lovelace'
    )

    const refused = await agent.act({
      steps: [{ ref: 'Delete', action: 'press' }],
    })
    expect(refused.ok).toBe(false)

    approveDestructive = true
    const approved = await agent.act({
      steps: [{ ref: 'Delete', action: 'press' }],
    })
    expect(approved.ok, approved.error?.message).toBe(true)
  })
})
