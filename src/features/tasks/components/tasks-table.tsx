import { useEffect, useState } from 'react'
import { type ColumnVisibilityState, useTable } from '@tanstack/react-table'
import { cn } from '@/lib/utils'
import {
  DataTableGrid,
  DataTablePagination,
  DataTableToolbar,
  dataTableFeatures,
} from '@/components/data-table'
import { priorities, statuses } from '../data/data'
import { type Task } from '../data/schema'
import { useTasksUrlState } from '../task-search'
import { DataTableBulkActions } from './data-table-bulk-actions'
import { tasksColumns as columns } from './tasks-columns'

type DataTableProps = {
  data: Task[]
  isLoading?: boolean
}

export function TasksTable({ data, isLoading = false }: DataTableProps) {
  // Local UI-only states
  const [rowSelection, setRowSelection] = useState({})
  const [columnVisibility, setColumnVisibility] =
    useState<ColumnVisibilityState>({})

  const {
    globalFilter,
    onGlobalFilterChange,
    columnFilters,
    onColumnFiltersChange,
    pagination,
    onPaginationChange,
    sorting,
    onSortingChange,
    resetFilters,
    ensurePageInRange,
  } = useTasksUrlState()

  const table = useTable({
    features: dataTableFeatures,
    data,
    getRowId: (task) => task.id,
    columns,
    state: {
      sorting,
      columnVisibility,
      rowSelection,
      columnFilters,
      globalFilter,
      pagination,
    },
    enableRowSelection: true,
    onRowSelectionChange: setRowSelection,
    // The URL hook already returns to the first page when a filter or sort changes.
    // The table's own reset would also fire on Back and Forward and lose the URL's page.
    autoResetPageIndex: false,
    onSortingChange,
    onColumnVisibilityChange: setColumnVisibility,
    globalFilterFn: (row, _columnId, filterValue) => {
      const id = String(row.getValue('id')).toLowerCase()
      const title = String(row.getValue('title')).toLowerCase()
      const searchValue = String(filterValue).trim().toLowerCase()

      return id.includes(searchValue) || title.includes(searchValue)
    },
    onPaginationChange,
    onGlobalFilterChange,
    onColumnFiltersChange,
  })

  const isFiltered = columnFilters.length > 0 || Boolean(globalFilter)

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
        searchPlaceholder='Filter by title or ID...'
        filters={[
          {
            columnId: 'status',
            title: 'Status',
            options: statuses,
          },
          {
            columnId: 'priority',
            title: 'Priority',
            options: priorities,
          },
        ]}
      />
      <DataTableGrid
        table={table}
        isLoading={isLoading}
        onResetFilters={isFiltered ? resetFilters : undefined}
        className='min-w-xl'
      />
      <DataTablePagination table={table} className='mt-auto' />
      <DataTableBulkActions table={table} />
    </div>
  )
}
