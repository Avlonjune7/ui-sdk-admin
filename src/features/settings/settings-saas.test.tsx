import { createAgent } from '@ui-sdk/react/agent'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { page, userEvent } from 'vitest/browser'
import { useAuthStore } from '@/stores/auth-store'
import { toast, Toaster } from '@/components/ui/toast'
import { SettingsApiKeys } from './api-keys'
import { SettingsBilling } from './billing'

let approveConfirm = false
const agent = createAgent({
  allow: (step) => !step.confirm || approveConfirm,
})

describe('SaaS Settings: Billing & API Keys', () => {
  beforeEach(() => {
    approveConfirm = false
    vi.stubEnv('VITE_AUTH_REQUIRED', 'false')
    useAuthStore.getState().auth.reset()
  })

  afterEach(() => {
    vi.restoreAllMocks()
    toast.dismiss()
    useAuthStore.getState().auth.reset()
  })

  it('fits every upgrade step and confirmation action on a narrow screen', async () => {
    await page.viewport(320, 700)
    try {
      const screen = await render(<SettingsBilling />)
      await screen.getByRole('button', { name: 'Change plan' }).click()
      await document.fonts.ready
      const dialog = screen.getByRole('dialog').element()
      await screen.getByText('Enterprise', { exact: true }).click()
      await expect
        .element(screen.getByRole('radio', { name: /Enterprise/ }))
        .toBeChecked()
      const steps = dialog.querySelector('[data-slot="stepper-list"]')!
      expect(steps.scrollWidth).toBeLessThanOrEqual(steps.clientWidth)
      await screen.getByRole('button', { name: 'Next' }).click()
      await screen.getByRole('button', { name: 'Next' }).click()
      await expect
        .element(screen.getByRole('button', { name: 'Confirm plan change' }))
        .toBeVisible()
      expect(dialog.scrollWidth).toBeLessThanOrEqual(dialog.clientWidth)
    } finally {
      await page.viewport(1280, 900)
    }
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

  it.each([
    ['true', 'token', null],
    ['false', 'token', null],
    ['true', '', null],
    ['false', '', 'admin'],
    ['true', 'token', 'user'],
  ] as const)(
    'restricts key management with guard=%s, token=%s, role=%s',
    async (guard, token, role) => {
      vi.stubEnv('VITE_AUTH_REQUIRED', guard)
      const { auth } = useAuthStore.getState()
      if (token) auth.setAccessToken(token)
      if (role)
        auth.setUser({
          accountNo: 'ACC-1',
          email: 'test@example.com',
          role: [role],
          exp: Date.now() + 60000,
        })
      const screen = await render(<SettingsApiKeys />)
      await expect
        .element(screen.getByText('Admin role required'))
        .toBeVisible()
      await expect
        .element(screen.getByRole('button', { name: 'Create API key' }))
        .not.toBeInTheDocument()
      await expect
        .element(screen.getByRole('button', { name: /Revoke/ }))
        .not.toBeInTheDocument()
    }
  )

  it('removes an open management dialog when a signed-in admin loses the user record', async () => {
    vi.stubEnv('VITE_AUTH_REQUIRED', 'true')
    const { auth } = useAuthStore.getState()
    auth.setAccessToken('token')
    auth.setUser({
      accountNo: 'ACC-1',
      email: 'test@example.com',
      role: ['admin'],
      exp: Date.now() + 60000,
    })
    const screen = await render(<SettingsApiKeys />)
    await userEvent.click(
      screen.getByRole('button', { name: 'Revoke Production Gateway' })
    )
    await expect.element(screen.getByRole('alertdialog')).toBeVisible()
    auth.setUser(null)
    await expect
      .element(screen.getByRole('alertdialog'))
      .not.toBeInTheDocument()
    await expect.element(screen.getByText('Admin role required')).toBeVisible()
  })

  it('does not fall back to anonymous management after session invalidation', async () => {
    const { auth } = useAuthStore.getState()
    auth.setSession(
      {
        accountNo: 'ACC-1',
        email: 'test@example.com',
        role: ['admin'],
        exp: Date.now() + 60000,
      },
      'token'
    )
    const screen = await render(<SettingsApiKeys />)
    const create = screen.getByRole('button', { name: 'Create API key' })
    await userEvent.click(create)
    await userEvent.fill(
      screen.getByRole('textbox', { name: 'Key label' }),
      'Private'
    )
    await userEvent.click(
      screen.getByRole('button', { name: 'Generate secret key' })
    )
    await expect.element(screen.getByText(/Save secret for/)).toBeVisible()
    auth.invalidate()
    await expect.element(screen.getByText('Admin role required')).toBeVisible()
    await expect.element(create).not.toBeInTheDocument()
    await expect
      .element(screen.getByText(/sk_live_ui_sdk_/))
      .not.toBeInTheDocument()
  })

  it.each(['Cancel', 'Generate secret key'])(
    'resets every field when reopened after %s',
    async (action) => {
      const screen = await render(<SettingsApiKeys />)
      const create = screen.getByRole('button', { name: 'Create API key' })
      const label = screen.getByRole('textbox', { name: 'Key label' })
      const expiration = screen.getByRole('combobox', { name: /expiration/i })
      await userEvent.click(create)
      await userEvent.fill(label, 'Temporary')
      await userEvent.click(expiration)
      await userEvent.click(
        screen.getByRole('option', { name: 'No expiration' })
      )
      await expect.element(expiration).toHaveTextContent('No expiration')
      screen
        .getByRole('treeitem', { name: /Manage webhooks/ })
        .element()
        .focus()
      await userEvent.keyboard(' ')
      await expect
        .element(screen.getByText('Permission scopes (2 selected)'))
        .toBeVisible()
      await userEvent.click(screen.getByRole('button', { name: action }))
      await expect.element(screen.getByRole('dialog')).not.toBeInTheDocument()
      await userEvent.click(create)
      await expect.element(label).toHaveValue('')
      await expect.element(expiration).toHaveTextContent('90 days')
      await expect
        .element(screen.getByText('Permission scopes (1 selected)'))
        .toBeVisible()
    }
  )

  it.each(['missing', 'denied', 'success'])(
    'reports the actual clipboard result (%s) without exposing the key',
    async (mode) => {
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
        'Copy test'
      )
      await userEvent.click(
        screen.getByRole('button', { name: 'Generate secret key' })
      )
      const secret = screen.getByText(/^sk_live_ui_sdk_/)
      await expect.element(secret).toBeVisible()
      const token = secret.element().textContent
      const writeText = vi
        .spyOn(navigator.clipboard, 'writeText')
        .mockResolvedValue(undefined)
      if (mode === 'missing') {
        const prototype: { clipboard?: Clipboard } = Navigator.prototype
        vi.spyOn(prototype, 'clipboard', 'get').mockReturnValue(undefined)
      } else if (mode === 'denied') {
        writeText.mockRejectedValue(new Error('Clipboard rejected ' + token))
      }
      await userEvent.click(screen.getByRole('button', { name: 'Copy secret' }))
      if (mode !== 'missing') expect(writeText).toHaveBeenCalledWith(token)
      const copied = screen.getByText('Copied API key to clipboard')
      if (mode === 'success') {
        await expect.element(copied).toBeVisible()
      } else {
        await expect
          .element(screen.getByText(/copy it manually/i).first())
          .toBeVisible()
        await expect.element(copied).not.toBeInTheDocument()
        await expect.element(secret).toBeVisible()
      }
      expect(screen.getByText(/sk_live_ui_sdk_/).all()).toHaveLength(1)
    }
  )

  it('restores focus to the same row after cancelling revocation', async () => {
    const screen = await render(<SettingsApiKeys />)
    const trigger = screen.getByRole('button', {
      name: 'Revoke Production Gateway',
    })
    await userEvent.click(trigger)
    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }))
    await expect
      .element(screen.getByRole('alertdialog'))
      .not.toBeInTheDocument()
    await expect.element(trigger).toHaveFocus()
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
    const createdRow = screen.getByRole('row', { name: /Staging Worker/ })
    await expect.element(createdRow.getByText('webhooks:manage')).toBeVisible()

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
    const denied = await agent.act({
      steps: [{ ref: 'Revoke key', action: 'press' }],
    })
    expect(denied.ok).toBe(false)
    await expect.element(screen.getByRole('alertdialog')).toBeVisible()
    approveConfirm = true
    const revokeResult = await agent.act({
      steps: [{ ref: 'Revoke key', action: 'press' }],
    })
    expect(revokeResult.ok, revokeResult.error?.message).toBe(true)
    await expect
      .element(screen.getByText('Revoked API key "Staging Worker"'))
      .toBeVisible()
    await expect
      .element(screen.getByRole('alertdialog'))
      .not.toBeInTheDocument()
    await expect.element(createdRow).not.toBeInTheDocument()
    await expect
      .element(screen.getByText(/Save secret for/))
      .not.toBeInTheDocument()
  })
})
