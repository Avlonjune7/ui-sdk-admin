import { createAgent } from '@ui-sdk/react/agent'
import { describe, expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { userEvent } from 'vitest/browser'
import { Toaster } from '@/components/ui/toast'
import { Dashboard } from './index'

vi.mock('@/components/layout/app-header', () => ({
  AppHeader: () => (
    <header>
      <nav aria-label='Primary shortcuts' />
    </header>
  ),
}))

const agent = createAgent()

describe('Dashboard', () => {
  it('names the interactive charts and shows keyboard focus', async () => {
    const screen = await render(<Dashboard />)
    for (const name of [
      'Revenue Comparison',
      'Revenue by Channel',
      'Traffic Overview',
    ]) {
      if (name === 'Traffic Overview')
        await screen.getByRole('tab', { name: 'Analytics' }).click()
      const chart = screen.getByRole('application', { name })
      await expect.element(chart).toBeVisible()
      chart.element().focus()
      await userEvent.keyboard('{ArrowRight}')
      await expect.element(chart).toHaveFocus()
      await expect
        .element(chart)
        .toHaveStyle({ outlineStyle: 'solid', outlineWidth: '2px' })
    }
  })

  it('switches periods via SegmentedControl, updates semantic KPIs, opens Reports meters, exports CSV, and passes UI SDK agent audit', async () => {
    const createObjectUrlSpy = vi.spyOn(URL, 'createObjectURL')
    const anchorClickSpy = vi
      .spyOn(HTMLAnchorElement.prototype, 'click')
      .mockImplementation(() => {})

    try {
      const screen = await render(
        <>
          <Toaster />
          <Dashboard />
        </>
      )

      await expect.element(screen.getByText('$189,540.00')).toBeVisible()
      await expect.element(screen.getByText('+27.9%')).toBeVisible()

      const snapshot = agent
        .snapshot()
        .filter(
          (entry) =>
            !entry.offPage &&
            entry.component !== 'more' &&
            entry.component !== 'closed'
        )
      for (const entry of snapshot) {
        expect(entry.label, `${entry.component} ${entry.ref}`).toBeTruthy()
      }

      const periodResult = await agent.act({
        steps: [{ ref: 'Reporting period', action: 'setValue', args: ['7d'] }],
      })
      expect(periodResult.ok, periodResult.error?.message).toBe(true)

      await expect.element(screen.getByText('$46,280.00')).toBeVisible()
      await expect.element(screen.getByText('-3.2%')).toBeVisible()

      await userEvent.click(screen.getByRole('tab', { name: 'Reports' }))
      await expect
        .element(screen.getByRole('meter', { name: 'API Gateway Uptime' }))
        .toBeVisible()
      await expect
        .element(screen.getByText('Monthly Financial Reconciliation'))
        .toBeVisible()

      await userEvent.click(screen.getByRole('button', { name: 'Export CSV' }))
      expect(createObjectUrlSpy).toHaveBeenCalledOnce()
      const [blob] = createObjectUrlSpy.mock.calls[0]
      if (!(blob instanceof Blob)) throw new Error('Expected a CSV blob')
      const [header, ...rows] = (await blob.text()).trim().split('\n')
      expect(header).toBe('Period,Label,CurrentRevenue,PreviousRevenue')
      expect(rows).toHaveLength(7)
      expect(rows.every((row) => row.startsWith('7d,'))).toBe(true)
      expect(
        rows.reduce((sum, row) => sum + Number(row.split(',')[2]), 0)
      ).toBe(46280)
      expect(anchorClickSpy).toHaveBeenCalledOnce()
      expect(anchorClickSpy.mock.contexts[0]).toHaveProperty(
        'download',
        'dashboard-7d.csv'
      )
      await expect
        .element(screen.getByText('Exported last 7 days CSV'))
        .toBeVisible()
    } finally {
      createObjectUrlSpy.mockRestore()
      anchorClickSpy.mockRestore()
    }
  })
})
