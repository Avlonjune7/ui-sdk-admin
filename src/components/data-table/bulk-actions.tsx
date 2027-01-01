import { useEffect, useId, useState } from 'react'
import { Toolbar, ToolbarButton, ToolbarSeparator } from '@ui-sdk/react/toolbar'
import { type RowData, type Table } from '@tanstack/react-table'
import { X } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { type DataTableFeatures } from './features'

type DataTableBulkActionsProps<TData extends RowData> = {
  table: Table<DataTableFeatures, TData>
  entityName: string
  children: React.ReactNode
}

export { ToolbarButton as DataTableBulkActionButton }

export function DataTableBulkActions<TData extends RowData>({
  table,
  entityName,
  children,
}: DataTableBulkActionsProps<TData>): React.ReactNode | null {
  const selectedRows = table.getFilteredSelectedRowModel().rows
  const selectedCount = selectedRows.length
  const descriptionId = useId()
  const [announcement, setAnnouncement] = useState('')

  useEffect(() => {
    if (selectedCount > 0) {
      const message = `${selectedCount} ${entityName}${selectedCount > 1 ? 's' : ''} selected. Bulk actions toolbar is available.`

      queueMicrotask(() => {
        setAnnouncement(message)
      })

      const timer = setTimeout(() => setAnnouncement(''), 3000)
      return () => clearTimeout(timer)
    }
  }, [selectedCount, entityName])

  const handleClearSelection = () => {
    table.resetRowSelection()
  }

  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (event.key !== 'Escape' || event.defaultPrevented) return

    const target = event.target as HTMLElement | null
    if (target?.closest('[data-slot="menu-content"]')) return

    event.preventDefault()
    handleClearSelection()
  }

  if (selectedCount === 0) {
    return null
  }

  return (
    <>
      <div
        aria-live='polite'
        aria-atomic='true'
        className='sr-only'
        role='status'
      >
        {announcement}
      </div>

      <Toolbar
        aria-label={`Bulk actions for ${selectedCount} selected ${entityName}${selectedCount > 1 ? 's' : ''}`}
        aria-describedby={descriptionId}
        onKeyDown={handleKeyDown}
        className='fixed bottom-6 left-1/2 z-50 w-max -translate-x-1/2 gap-x-1 p-1 shadow-floating sm:gap-x-2 sm:p-2'
      >
        <Tooltip>
          <ToolbarButton
            render={
              <TooltipTrigger
                render={
                  <Button
                    variant='outline'
                    size='icon'
                    onClick={handleClearSelection}
                    className='size-6 rounded-full'
                    aria-label='Clear selection'
                  />
                }
              />
            }
          >
            <X aria-hidden='true' />
            <span className='sr-only'>Clear selection</span>
          </ToolbarButton>
          <TooltipContent>
            <p>Clear selection (Escape)</p>
          </TooltipContent>
        </Tooltip>

        <ToolbarSeparator className='mx-0' />

        <div className='flex items-center gap-x-1 text-sm' id={descriptionId}>
          <Badge
            variant='default'
            className='min-w-8'
            aria-label={`${selectedCount} selected`}
          >
            {selectedCount}
          </Badge>{' '}
          <span className='hidden sm:inline'>
            {entityName}
            {selectedCount > 1 ? 's' : ''}
          </span>{' '}
          selected
        </div>

        <ToolbarSeparator className='mx-0' />

        {children}
      </Toolbar>
    </>
  )
}
