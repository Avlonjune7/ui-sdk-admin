import { useState } from 'react'
import { type RowSelectionState, useTable } from '@tanstack/react-table'
import { describe, expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { page, userEvent } from 'vitest/browser'
import { sleep } from '@/lib/utils'
import { dataTableFeatures } from './features'
import { DataTableMultiDeleteDialog } from './multi-delete-dialog'

vi.mock('@/lib/utils', async (orig) => ({
  ...(await orig()),
  sleep: vi.fn(() => Promise.resolve()),
}))

const data = [{ id: 'A' }, { id: 'B' }, { id: 'C' }]

function Harness({ entityName = 'task' }: { entityName?: string }) {
  const [open, setOpen] = useState(true)
  const [selection, setSelection] = useState<RowSelectionState>({
    A: true,
    B: true,
  })
  const table = useTable({
    features: dataTableFeatures,
    columns: [{ accessorKey: 'id' }],
    data,
    getRowId: (row) => row.id,
    state: { rowSelection: selection },
    onRowSelectionChange: setSelection,
  })
  return (
    <>
      <output data-testid='selected'>{Object.keys(selection).join(',')}</output>
      <button type='button' onClick={() => setOpen(true)}>
        Reopen
      </button>
      <button type='button' onClick={() => table.setRowSelection({ C: true })}>
        Select C
      </button>
      <DataTableMultiDeleteDialog
        entityName={entityName}
        open={open}
        onOpenChange={setOpen}
        table={table}
      />
    </>
  )
}

describe('DataTableMultiDeleteDialog', () => {
  const input = page.getByRole('textbox', {
    name: /Confirm by typing "DELETE"/i,
  })
  const submit = page.getByRole('button', { name: 'Delete' })
  const reopen = page.getByRole('button', { name: 'Reopen' })
  const selected = page.getByTestId('selected')

  it.each(['task', 'user'])(
    'requires confirmation and clears the draft on cancel for %s rows',
    async (entityName) => {
      await render(<Harness entityName={entityName} />)
      await expect
        .element(
          page.getByRole('heading', {
            level: 2,
            name: `Delete 2 ${entityName}s`,
          })
        )
        .toBeVisible()
      await expect
        .element(
          page.getByText(
            `Are you sure you want to delete the selected ${entityName}s?`,
            { exact: false }
          )
        )
        .toBeVisible()
      await expect.element(submit).toBeDisabled()
      await userEvent.fill(input, 'wrong-input')
      await expect.element(submit).toBeDisabled()
      await userEvent.fill(input, 'DELETE')
      await expect.element(submit).toBeEnabled()
      await expect.element(submit).toHaveAttribute('data-agent-confirm')
      await userEvent.click(page.getByRole('button', { name: 'Cancel' }))
      await expect.element(selected).toHaveTextContent('A,B')
      await userEvent.click(reopen)
      await expect.element(input).toHaveValue('')
    }
  )

  it.each(['click', 'Enter'])(
    'preserves the next selection and draft when a previous %s submission finishes',
    async (method) => {
      let finish!: () => void
      const pending = new Promise<void>((resolve) => {
        finish = resolve
      })
      vi.mocked(sleep).mockReturnValueOnce(pending)
      await render(<Harness />)
      await userEvent.fill(input, 'DELETE')
      if (method === 'click') await userEvent.click(submit)
      else await userEvent.keyboard('{Enter}')
      await expect.element(selected).toBeEmptyDOMElement()
      await userEvent.click(page.getByRole('button', { name: 'Select C' }))
      await userEvent.click(reopen)
      await expect.element(input).toHaveValue('')
      await userEvent.fill(input, 'NEW')
      finish()
      await pending
      await new Promise(requestAnimationFrame)
      await expect
        .element(page.getByRole('heading', { name: 'Delete 1 task' }))
        .toBeVisible()
      await expect.element(input).toHaveValue('NEW')
      await userEvent.click(page.getByRole('button', { name: 'Cancel' }))
      await expect.element(selected).toHaveTextContent('C')
    }
  )
})
