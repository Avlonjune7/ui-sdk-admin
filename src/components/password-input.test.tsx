import { useForm } from 'react-hook-form'
import { createAgent } from '@ui-sdk/react/agent'
import { describe, expect, it } from 'vitest'
import { render } from 'vitest-browser-react'
import { userEvent } from 'vitest/browser'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
} from '@/components/ui/form'
import { PasswordInput } from './password-input'

const agent = createAgent()

describe('PasswordInput', () => {
  it('renders the password input and APG toggle button', async () => {
    const { getByPlaceholder, getByRole } = await render(
      <PasswordInput placeholder='password' />
    )

    const passwordInput = getByPlaceholder('password')
    const showPasswordButton = getByRole('button', { name: 'Show password' })

    await expect.element(passwordInput).toBeInTheDocument()
    await expect.element(passwordInput).toHaveAttribute('type', 'password')
    await expect.element(showPasswordButton).toBeVisible()
    await expect
      .element(showPasswordButton)
      .toHaveAttribute('aria-pressed', 'false')
  })

  it('toggles visibility with aria-pressed while keeping a stable accessible name and hides on submit', async () => {
    const { getByPlaceholder, getByRole } = await render(
      <form onSubmit={(e) => e.preventDefault()}>
        <PasswordInput name='password' placeholder='password' />
        <button type='submit'>Submit</button>
      </form>
    )

    const passwordInput = getByPlaceholder('password')
    const toggleButton = getByRole('button', { name: 'Show password' })

    await userEvent.fill(passwordInput, 'hunter22')
    await userEvent.click(toggleButton)

    await expect.element(passwordInput).toHaveAttribute('type', 'text')
    await expect.element(toggleButton).toHaveAttribute('aria-pressed', 'true')

    await userEvent.click(getByRole('button', { name: 'Submit' }))

    await expect.element(passwordInput).toHaveAttribute('type', 'password')
    await expect.element(toggleButton).toHaveAttribute('aria-pressed', 'false')
  })

  it('disables both the input and toggle button when disabled', async () => {
    const { getByPlaceholder, getByRole } = await render(
      <PasswordInput placeholder='password' disabled />
    )

    const passwordInput = getByPlaceholder('password')
    const showPasswordButton = getByRole('button', { name: 'Show password' })
    await expect.element(showPasswordButton).toBeDisabled()
    await expect.element(passwordInput).toBeDisabled()
  })

  it('works with FormLabel, react-hook-form field spread, and UI SDK agent bridge', async () => {
    function PasswordInLabeledForm() {
      const form = useForm<{ password: string }>({
        defaultValues: { password: '' },
      })

      return (
        <Form {...form}>
          <form>
            <FormField
              control={form.control}
              name='password'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Password</FormLabel>
                  <FormControl>
                    <PasswordInput {...field} />
                  </FormControl>
                </FormItem>
              )}
            />
          </form>
        </Form>
      )
    }

    const { getByLabelText } = await render(<PasswordInLabeledForm />)

    const password = getByLabelText(/^Password$/i)
    await expect.element(password).toHaveAttribute('type', 'password')
    await expect.element(password).not.toHaveAttribute('aria-describedby')

    const snapshot = agent.snapshot().filter((entry) => !entry.offPage)
    expect(snapshot.some((entry) => entry.label === 'Password')).toBe(true)

    const result = await agent.act({
      steps: [
        { ref: 'Password', action: 'setValue', args: ['secret-from-agent'] },
      ],
    })
    expect(result.ok, result.error?.message).toBe(true)
    await expect.element(password).toHaveValue('secret-from-agent')
  })
})
