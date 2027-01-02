'use client'

import { useState } from 'react'
import { type RowData, type Table } from '@tanstack/react-table'
import { AlertTriangle } from 'lucide-react'
import { sleep } from '@/lib/utils'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { toast } from '@/components/ui/toast'
import { ConfirmDialog } from '@/components/confirm-dialog'
import { type DataTableFeatures } from './features'

type DataTableMultiDeleteDialogProps<TData extends RowData> = {
  open: boolean
  onOpenChange: (open: boolean) => void
  table: Table<DataTableFeatures, TData>
  /** Singular entity noun, e.g. 'user' or 'task'. */
  entityName: string
  /** Optional plural noun; defaults to `${entityName}s`. */
  entityNamePlural?: string
}

const CONFIRM_WORD = 'DELETE'

export function DataTableMultiDeleteDialog<TData extends RowData>({
  open,
  onOpenChange,
  table,
  entityName,
  entityNamePlural = `${entityName}s`,
}: DataTableMultiDeleteDialogProps<TData>) {
  const [value, setValue] = useState('')
  const selectedRows = table.getFilteredSelectedRowModel().rows
  const noun = selectedRows.length > 1 ? entityNamePlural : entityName
  const formId = `${entityNamePlural}-multi-delete-form`

  const targets = open
    ? JSON.stringify(selectedRows.map((row) => row.id).sort())
    : ''
  const [previousTargets, setPreviousTargets] = useState(targets)
  if (targets !== previousTargets) {
    setPreviousTargets(targets)
    setValue('')
  }

  const handleDelete = () => {
    if (!selectedRows.length) return
    if (value.trim() !== CONFIRM_WORD) {
      toast.error(`Please type "${CONFIRM_WORD}" to confirm.`)
      return
    }

    const ids = selectedRows.map((row) => row.id)
    onOpenChange(false)
    table.setRowSelection((previous) => {
      const next = { ...previous }
      for (const id of ids) delete next[id]
      return next
    })

    toast.promise(sleep(2000), {
      loading: `Deleting ${entityNamePlural}...`,
      success: `Deleted ${ids.length} ${noun}`,
      error: 'Error',
    })
  }

  return (
    <ConfirmDialog
      open={open}
      onOpenChange={onOpenChange}
      form={formId}
      disabled={!selectedRows.length || value.trim() !== CONFIRM_WORD}
      title={
        <span className='text-destructive-strong'>
          <AlertTriangle
            className='me-1 inline-block stroke-destructive-strong'
            size={18}
          />{' '}
          Delete {selectedRows.length} {noun}
        </span>
      }
      desc={
        <form
          id={formId}
          onSubmit={(e) => {
            e.preventDefault()
            handleDelete()
          }}
          className='space-y-4'
        >
          <p className='mb-2'>
            Are you sure you want to delete the selected {entityNamePlural}?{' '}
            <br />
            This action cannot be undone.
          </p>

          <Label className='my-4 flex flex-col items-start gap-1.5'>
            <span>Confirm by typing &quot;{CONFIRM_WORD}&quot;:</span>
            <Input
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder={`Type "${CONFIRM_WORD}" to confirm.`}
              autoFocus
            />
          </Label>

          <Alert variant='destructive'>
            <AlertTitle>Warning!</AlertTitle>
            <AlertDescription>
              Please be careful, this operation can not be rolled back.
            </AlertDescription>
          </Alert>
        </form>
      }
      confirmText='Delete'
      destructive
    />
  )
}
