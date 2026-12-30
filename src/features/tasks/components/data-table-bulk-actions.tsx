import { useState } from 'react'
import { type RowData, type Table } from '@tanstack/react-table'
import { Trash2, CircleArrowUp, ArrowUpDown, Download } from 'lucide-react'
import { sleep } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { toast } from '@/components/ui/toast'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import {
  type DataTableFeatures,
  DataTableBulkActionButton,
  DataTableBulkActions as BulkActionsToolbar,
} from '@/components/data-table'
import { priorities, statuses } from '../data/data'
import { type Task } from '../data/schema'
import { TasksMultiDeleteDialog } from './tasks-multi-delete-dialog'

type DataTableBulkActionsProps<TData extends RowData> = {
  table: Table<DataTableFeatures, TData>
}

export function DataTableBulkActions<TData extends RowData>({
  table,
}: DataTableBulkActionsProps<TData>) {
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const selectedRows = table.getFilteredSelectedRowModel().rows

  const handleBulkStatusChange = (status: string) => {
    const selectedTasks = selectedRows.map((row) => row.original as Task)
    table.resetRowSelection()
    toast.promise(sleep(2000), {
      loading: 'Updating status...',
      success: () =>
        `Status updated to "${status}" for ${selectedTasks.length} task${selectedTasks.length > 1 ? 's' : ''}.`,
      error: 'Error',
    })
  }

  const handleBulkPriorityChange = (priority: string) => {
    const selectedTasks = selectedRows.map((row) => row.original as Task)
    table.resetRowSelection()
    toast.promise(sleep(2000), {
      loading: 'Updating priority...',
      success: () =>
        `Priority updated to "${priority}" for ${selectedTasks.length} task${selectedTasks.length > 1 ? 's' : ''}.`,
      error: 'Error',
    })
  }

  const handleBulkExport = () => {
    const selectedTasks = selectedRows.map((row) => row.original as Task)
    table.resetRowSelection()
    toast.promise(sleep(2000), {
      loading: 'Exporting tasks...',
      success: () =>
        `Exported ${selectedTasks.length} task${selectedTasks.length > 1 ? 's' : ''} to CSV.`,
      error: 'Error',
    })
  }

  return (
    <>
      <BulkActionsToolbar table={table} entityName='task'>
        <DropdownMenu>
          <Tooltip>
            <DataTableBulkActionButton
              render={
                <TooltipTrigger
                  render={
                    <DropdownMenuTrigger
                      render={
                        <Button
                          variant='outline'
                          size='icon'
                          className='size-8'
                          aria-label='Update status'
                        />
                      }
                    />
                  }
                />
              }
            >
              <CircleArrowUp aria-hidden='true' />
              <span className='sr-only'>Update status</span>
            </DataTableBulkActionButton>
            <TooltipContent>
              <p>Update status</p>
            </TooltipContent>
          </Tooltip>
          <DropdownMenuContent sideOffset={14}>
            {statuses.map((status) => (
              <DropdownMenuItem
                key={status.value}
                onClick={() => handleBulkStatusChange(status.value)}
              >
                {status.icon && (
                  <status.icon className='size-4 text-muted-foreground' />
                )}
                {status.label}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        <DropdownMenu>
          <Tooltip>
            <DataTableBulkActionButton
              render={
                <TooltipTrigger
                  render={
                    <DropdownMenuTrigger
                      render={
                        <Button
                          variant='outline'
                          size='icon'
                          className='size-8'
                          aria-label='Update priority'
                        />
                      }
                    />
                  }
                />
              }
            >
              <ArrowUpDown aria-hidden='true' />
              <span className='sr-only'>Update priority</span>
            </DataTableBulkActionButton>
            <TooltipContent>
              <p>Update priority</p>
            </TooltipContent>
          </Tooltip>
          <DropdownMenuContent sideOffset={14}>
            {priorities.map((priority) => (
              <DropdownMenuItem
                key={priority.value}
                onClick={() => handleBulkPriorityChange(priority.value)}
              >
                {priority.icon && (
                  <priority.icon className='size-4 text-muted-foreground' />
                )}
                {priority.label}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        <Tooltip>
          <DataTableBulkActionButton
            render={
              <TooltipTrigger
                render={
                  <Button
                    variant='outline'
                    size='icon'
                    onClick={handleBulkExport}
                    className='size-8'
                    aria-label='Export tasks'
                  />
                }
              />
            }
          >
            <Download aria-hidden='true' />
            <span className='sr-only'>Export tasks</span>
          </DataTableBulkActionButton>
          <TooltipContent>
            <p>Export tasks</p>
          </TooltipContent>
        </Tooltip>

        <Tooltip>
          <DataTableBulkActionButton
            render={
              <TooltipTrigger
                render={
                  <Button
                    variant='destructive'
                    size='icon'
                    onClick={() => setShowDeleteConfirm(true)}
                    className='size-8'
                    aria-label='Delete selected tasks'
                  />
                }
              />
            }
          >
            <Trash2 aria-hidden='true' />
            <span className='sr-only'>Delete selected tasks</span>
          </DataTableBulkActionButton>
          <TooltipContent>
            <p>Delete selected tasks</p>
          </TooltipContent>
        </Tooltip>
      </BulkActionsToolbar>

      <TasksMultiDeleteDialog
        open={showDeleteConfirm}
        onOpenChange={setShowDeleteConfirm}
        table={table}
      />
    </>
  )
}
