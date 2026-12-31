import { createAgent } from '@ui-sdk/react/agent'
import { beforeEach, describe, expect, it } from 'vitest'
import { render } from 'vitest-browser-react'
import { userEvent } from 'vitest/browser'
import { useAuthStore } from '@/stores/auth-store'
import { Toaster } from '@/components/ui/toast'
import { SettingsApiKeys } from './api-keys'
import { SettingsBilling } from './billing'

let approveConfirm = false
const agent = createAgent({
  allow: (step) => !step.confirm || approveConfirm,
})

describe('SaaS Settings: Billing & API Keys', () => {
  beforeEach(() => {
    approveConfirm = false
    useAuthStore.getState().auth.reset()
  })

  it('renders quota Meters and walks through Stepper plan upgrade with data-agent-confirm gate', async () => {
    const screen = await render(
      <>
        <Toaster />
        <SettingsBilling />
      </>
    )

    await expect
      .element(screen.getByRole('meter', { name: 'Monthly API Requests' }))
      .toHaveAttribute('aria-valuenow', '742000')
    await expect
      .element(screen.getByRole('meter', { name: 'Artifact Storage' }))
      .toBeVisible()

    const visibleSnapshot = agent
      .snapshot()
      .filter(
        (entry) =>
          !entry.offPage &&
          entry.component !== 'more' &&
          entry.component !== 'closed'
      )
    for (const entry of visibleSnapshot) {
      expect(entry.label, `${entry.component} ${entry.ref}`).toBeTruthy()
    }

    await userEvent.click(screen.getByRole('button', { name: 'Change plan' }))
    await userEvent.click(screen.getByRole('radio', { name: /Enterprise/ }))
    await userEvent.click(screen.getByRole('button', { name: 'Next' }))
    await userEvent.click(screen.getByRole('radio', { name: 'Annual (-20%)' }))
    await userEvent.click(screen.getByRole('button', { name: 'Next' }))

    await expect.element(screen.getByText('$79 / mo')).toBeVisible()

    const blocked = await agent.act({
      steps: [{ ref: 'Confirm plan change', action: 'press' }],
    })
    expect(blocked.ok).toBe(false)

    approveConfirm = true
    const allowed = await agent.act({
      steps: [{ ref: 'Confirm plan change', action: 'press' }],
    })
    expect(allowed.ok, allowed.error?.message).toBe(true)
    await expect.element(screen.getByText('Enterprise Plan')).toBeVisible()
  })

  it('creates scoped API keys via Tree checkboxes without leaking raw token in toast or agent snapshot, and revokes with confirmation', async () => {
    const screen = await render(
      <>
        <Toaster />
        <SettingsApiKeys />
      </>
    )

    await userEvent.click(
      screen.getByRole('button', { name: 'Create API key' })
    )
    await userEvent.fill(
      screen.getByRole('textbox', { name: 'Key label' }),
      'Staging Worker'
    )

    const webhooksScope = screen.getByRole('treeitem', {
      name: /Manage webhooks/,
    })
    webhooksScope.element().focus()
    await userEvent.keyboard(' ')

    await userEvent.click(
      screen.getByRole('button', { name: 'Generate secret key' })
    )

    await expect
      .element(screen.getByText('Created API key "Staging Worker"'))
      .toBeVisible()
    await expect.element(screen.getByText(/Save secret for/)).toBeVisible()

    const snapshotLabels = agent
      .snapshot()
      .filter((entry) => !entry.offPage)
      .map((entry) => entry.label ?? '')
    expect(snapshotLabels.some((l) => l.includes('sk_live_ui_sdk_'))).toBe(
      false
    )

    await userEvent.click(
      screen.getByRole('button', { name: 'Revoke Staging Worker' })
    )
    approveConfirm = true
    const revokeResult = await agent.act({
      steps: [{ ref: 'Revoke key', action: 'press' }],
    })
    expect(revokeResult.ok, revokeResult.error?.message).toBe(true)
    await expect
      .element(screen.getByText('Revoked API key "Staging Worker"'))
      .toBeVisible()
  })
})
