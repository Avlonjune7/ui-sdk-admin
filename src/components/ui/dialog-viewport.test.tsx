import '@/styles/index.css'
import { afterEach, expect, it } from 'vitest'
import { render } from 'vitest-browser-react'
import { page, userEvent } from 'vitest/browser'
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
} from './alert-dialog'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from './dialog'

afterEach(async () => {
  await page.viewport(1280, 900)
})

it.each(['dialog', 'alertdialog'] as const)(
  'keeps long %s content reachable in a short viewport',
  async (role) => {
    await page.viewport(640, 320)
    const body = <div style={{ height: 600 }}>Long content</div>
    await render(
      role === 'dialog' ? (
        <Dialog defaultOpen>
          <DialogContent>
            <DialogTitle>Review</DialogTitle>
            <DialogDescription>Review changes</DialogDescription>
            {body}
            <DialogClose>Cancel</DialogClose>
          </DialogContent>
        </Dialog>
      ) : (
        <AlertDialog defaultOpen>
          <AlertDialogContent>
            <AlertDialogTitle>Review</AlertDialogTitle>
            <AlertDialogDescription>Review changes</AlertDialogDescription>
            {body}
            <AlertDialogCancel>Cancel</AlertDialogCancel>
          </AlertDialogContent>
        </AlertDialog>
      )
    )
    const popup = page.getByRole(role)
    await expect.element(popup).toBeVisible()
    const panel = popup.element()
    expect(panel.getBoundingClientRect().top).toBeGreaterThanOrEqual(0)
    expect(panel.getBoundingClientRect().bottom).toBeLessThanOrEqual(
      window.innerHeight
    )
    expect(panel.scrollHeight).toBeGreaterThan(panel.clientHeight)
    expect(getComputedStyle(panel).overflowY).toBe('auto')
    panel.scrollTop = 0
    await userEvent.click(page.getByRole('button', { name: 'Cancel' }))
    await expect.element(popup).not.toBeInTheDocument()
  }
)
