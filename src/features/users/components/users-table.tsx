import { useEffect, useState } from 'react'
import { type ColumnVisibilityState, useTable } from '@tanstack/react-table'
import { cn } from '@/lib/utils'
import { type NavigateFn, useTableUrlState } from '@/hooks/use-table-url-state'
import {
  DataTableGrid,
  DataTablePagination,
  DataTableToolbar,
  dataTableFeatures,
} from '@/components/data-table'
import { roles, statuses } from '../data/data'
import { type User } from '../data/schema'
import { DataTableBulkActions } from './data-table-bulk-actions'
import { usersColumns as columns } from './users-columns'

const filters = [
  { columnId: 'status', title: 'Status', options: [...statuses] },
  { columnId: 'role', title: 'Role', options: [...roles] },
]

type DataTableProps = {
  data: User[]
  search: Record<string, unknown>
  navigate: NavigateFn
  isLoading?: boolean
}

export function UsersTable({
  data,
  search,
  navigate,
  isLoading = false,
}: DataTableProps) {
  // Local UI-only states
  const [rowSelection, setRowSelection] = useState({})
  const [columnVisibility, setColumnVisibility] =
    useState<ColumnVisibilityState>({})

  // Synced with URL states (keys/defaults mirror users route search schema)
  const {
    columnFilters,
    onColumnFiltersChange,
    pagination,
    onPaginationChange,
    sorting,
    onSortingChange,
    resetFilters,
    ensurePageInRange,
  } = useTableUrlState({
    search,
    navigate,
    globalFilter: { enabled: false },
    columnFilters: [
      // username per-column text filter
      { columnId: 'username', searchKey: 'username', type: 'string' },
      { columnId: 'status', searchKey: 'status', type: 'array' },
      { columnId: 'role', searchKey: 'role', type: 'array' },
    ],
  })

  const table = useTable({
    features: dataTableFeatures,
    data,
    getRowId: (user) => user.id,
    columns,
    state: {
      sorting,
      pagination,
      rowSelection,
      columnFilters,
      columnVisibility,
    },
    enableRowSelection: true,
    onPaginationChange,
    onColumnFiltersChange,
    onRowSelectionChange: setRowSelection,
    // The URL hook already returns to the first page when a filter or sort changes.
    // The table's own reset would also fire on Back and Forward and lose the URL's page.
    autoResetPageIndex: false,
    onSortingChange,
    onColumnVisibilityChange: setColumnVisibility,
  })

  const isFiltered = columnFilters.length > 0

  const pageCount = table.getPageCount()
  useEffect(() => {
    if (!isLoading) ensurePageInRange(pageCount)
  }, [isLoading, pageCount, ensurePageInRange])

  return (
    <div
      className={cn(
        'has-[div[role="toolbar"]]:mb-16', // Reserve room for the bulk actions toolbar so it doesn't cover the pagination
        'flex flex-1 flex-col gap-4'
      )}
    >
      <DataTableToolbar
        table={table}
        onResetFilters={resetFilters}
        searchPlaceholder='Filter users...'
        searchKey='username'
        filters={filters}
      />
      <DataTableGrid
        table={table}
        isLoading={isLoading}
        onResetFilters={isFiltered ? resetFilters : undefined}
        stickyColumns
      />
      <DataTablePagination table={table} className='mt-auto' />
      <DataTableBulkActions table={table} />
    </div>
  )
}
