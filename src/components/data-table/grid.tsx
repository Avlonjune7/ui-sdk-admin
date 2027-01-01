import {
  type ReactTable,
  type RowData,
  flexRender,
} from '@tanstack/react-table'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { EmptyState } from '@/components/empty-state'
import { type DataTableFeatures } from './features'

type DataTableGridProps<TData extends RowData> = {
  table: ReactTable<DataTableFeatures, TData>
  isLoading: boolean
  onResetFilters?: () => void
  className?: string
  stickyColumns?: boolean
}

export function DataTableGrid<TData extends RowData>({
  table,
  isLoading,
  onResetFilters,
  className,
  stickyColumns,
}: DataTableGridProps<TData>) {
  const visibleColumns = table.getVisibleLeafColumns()
  return (
    <div className='@container overflow-hidden rounded-xl border bg-card'>
      <Table className={className}>
        <TableHeader>
          {table.getHeaderGroups().map((headerGroup) => (
            <TableRow key={headerGroup.id} className='group/row'>
              {headerGroup.headers.map((header) => {
                const sorted =
                  !header.isPlaceholder && header.column.getIsSorted()
                return (
                  <TableHead
                    key={header.id}
                    scope={header.colSpan > 1 ? 'colgroup' : 'col'}
                    colSpan={header.colSpan}
                    aria-sort={
                      sorted
                        ? sorted === 'asc'
                          ? 'ascending'
                          : 'descending'
                        : undefined
                    }
                    className={cn(
                      stickyColumns &&
                        'bg-background group-hover/row:bg-muted group-data-[state=selected]/row:bg-muted',
                      header.column.columnDef.meta?.className,
                      header.column.columnDef.meta?.thClassName
                    )}
                  >
                    {header.isPlaceholder
                      ? null
                      : flexRender(
                          header.column.columnDef.header,
                          header.getContext()
                        )}
                  </TableHead>
                )
              })}
            </TableRow>
          ))}
        </TableHeader>
        <TableBody>
          {isLoading ? (
            Array.from({ length: table.state.pagination.pageSize }).map(
              (_, idx) => (
                <TableRow key={`skeleton-${idx}`}>
                  {visibleColumns.map((col) => (
                    <TableCell key={col.id}>
                      <Skeleton className='h-5 w-full' />
                    </TableCell>
                  ))}
                </TableRow>
              )
            )
          ) : table.getRowModel().rows?.length ? (
            table.getRowModel().rows.map((row) => (
              <TableRow
                key={row.id}
                data-state={row.getIsSelected() && 'selected'}
                className='group/row'
              >
                {row.getVisibleCells().map((cell) => (
                  <TableCell
                    key={cell.id}
                    className={cn(
                      stickyColumns &&
                        'bg-card group-hover/row:bg-muted group-data-[state=selected]/row:bg-muted',
                      cell.column.columnDef.meta?.className,
                      cell.column.columnDef.meta?.tdClassName
                    )}
                  >
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </TableCell>
                ))}
              </TableRow>
            ))
          ) : (
            <TableRow>
              <TableCell colSpan={visibleColumns.length} className='p-0'>
                <EmptyState
                  className='sticky inset-s-0 w-[100cqi] px-4 whitespace-normal'
                  description={
                    onResetFilters
                      ? 'Try adjusting or clearing your filters.'
                      : undefined
                  }
                  action={
                    onResetFilters ? (
                      <Button
                        variant='outline'
                        size='sm'
                        onClick={onResetFilters}
                      >
                        Reset filters
                      </Button>
                    ) : undefined
                  }
                />
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  )
}
