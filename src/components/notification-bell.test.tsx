import { createAgent } from '@ui-sdk/react/agent'
import { describe, expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { userEvent } from 'vitest/browser'
import { NotificationBell } from './notification-bell'

const agent = createAgent()

describe('NotificationBell', () => {
  it('filters unread items, marks single or all notifications read, and exposes named controls to UI SDK agent', async () => {
    const onSelect = vi.fn()
    const screen = await render(
      <NotificationBell onSelectNotification={onSelect} />
    )

    const unreadBadge = screen.container.querySelector('[data-slot="badge"]')
    expect(unreadBadge?.getAttribute('data-variant')).toBe('destructive')

    const openResult = await agent.act({
      steps: [{ ref: 'Open notifications', action: 'press' }],
    })
    expect(openResult.ok, openResult.error?.message).toBe(true)

    await expect.element(screen.getByText('3 unread updates')).toBeVisible()

    const visibleEntries = agent
      .snapshot()
      .filter(
        (entry) =>
          !entry.offPage &&
          entry.component !== 'more' &&
          entry.component !== 'closed'
      )
    for (const entry of visibleEntries) {
      expect(entry.label, `${entry.component} ${entry.ref}`).toBeTruthy()
    }

    await userEvent.click(screen.getByRole('tab', { name: 'Unread (3)' }))
    await expect.element(screen.getByText('Task assigned to you')).toBeVisible()

    await userEvent.click(
      screen.getByRole('button', { name: 'Mark all as read' })
    )
    await expect.element(screen.getByText('No unread updates')).toBeVisible()
    await expect.element(screen.getByText('All caught up')).toBeVisible()

    await userEvent.click(screen.getByRole('tab', { name: 'All (4)' }))
    await userEvent.click(
      screen.getByRole('button', { name: /Task assigned to you/ })
    )
    expect(onSelect).toHaveBeenCalledWith(
      expect.objectContaining({
        id: 'notif-task-1002',
        href: '/tasks/TASK-1002',
        unread: false,
      })
    )
  })
})
