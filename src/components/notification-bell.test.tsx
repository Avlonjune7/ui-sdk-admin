import { createAgent } from '@ui-sdk/react/agent'
import { describe, expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { page, userEvent } from 'vitest/browser'
import { NotificationBell } from './notification-bell'

const agent = createAgent()

describe('NotificationBell', () => {
  it('centers icons and unread dots on the full message and fits the last row', async () => {
    await page.viewport(1280, 900)
    const screen = await render(<NotificationBell />)
    await screen.getByRole('button', { name: 'Open notifications' }).click()
    const panel = screen.getByRole('tabpanel')
    await expect.element(panel).toBeVisible()
    const center = (element: Element) => {
      const rect = element.getBoundingClientRect()
      return rect.top + rect.height / 2
    }
    const rows = panel.getByRole('button').elements()
    expect(rows).toHaveLength(4)
    for (const row of rows) {
      expect(center(row.querySelector('svg')!)).toBeCloseTo(center(row), 0)
      const dot = row.querySelector('[aria-label="Unread"]')
      if (dot) expect(center(dot)).toBeCloseTo(center(row), 0)
    }
    expect(rows.at(-1)!.getBoundingClientRect().bottom).toBeLessThanOrEqual(
      panel.element().getBoundingClientRect().bottom
    )
  })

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
        link: { to: '/tasks/$taskId', params: { taskId: 'TASK-1002' } },
        unread: false,
      })
    )
  })
})

it.each(['ltr', 'rtl'])(
  'keeps notification actions reachable in a small viewport (%s)',
  async (dir) => {
    const oldDir = document.documentElement.dir
    try {
      await page.viewport(320, 360)
      document.documentElement.dir = dir
      const screen = await render(<NotificationBell />)
      await screen.getByRole('button', { name: 'Open notifications' }).click()
      const mark = screen.getByRole('button', { name: 'Mark all as read' })
      await expect.element(mark).toBeVisible()
      const popup = mark.element().closest('[popover]')!
      await Promise.all(
        popup.getAnimations().map((animation) => animation.finished)
      )
      const rect = popup.getBoundingClientRect()
      expect(rect.left).toBeGreaterThanOrEqual(0)
      expect(rect.right).toBeLessThanOrEqual(window.innerWidth)
      expect(rect.bottom).toBeLessThanOrEqual(window.innerHeight)
      expect(popup.scrollWidth).toBe(popup.clientWidth)
      await mark.click()
      await expect.element(screen.getByText('No unread updates')).toBeVisible()
      await screen
        .getByRole('button', { name: /Monthly SLA report ready/ })
        .click()
      await expect.element(mark).not.toBeInTheDocument()
    } finally {
      document.documentElement.dir = oldDir
      await page.viewport(1280, 900)
    }
  }
)
