'use client'

import { type RowData, type Table } from '@tanstack/react-table'
import { type DataTableFeatures } from '@/components/data-table'
import { DataTableMultiDeleteDialog } from '@/components/data-table/multi-delete-dialog'

type UserMultiDeleteDialogProps<TData extends RowData> = {
  open: boolean
  onOpenChange: (open: boolean) => void
  table: Table<DataTableFeatures, TData>
}

export function UsersMultiDeleteDialog<TData extends RowData>(
  props: UserMultiDeleteDialogProps<TData>
) {
  return <DataTableMultiDeleteDialog {...props} entityName='user' />
}
