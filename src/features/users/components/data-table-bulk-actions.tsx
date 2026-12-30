import { useState } from 'react'
import { type RowData, type Table } from '@tanstack/react-table'
import { Trash2, UserX, UserCheck, Mail } from 'lucide-react'
import { sleep } from '@/lib/utils'
import { Button } from '@/components/ui/button'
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
import { type User } from '../data/schema'
import { UsersMultiDeleteDialog } from './users-multi-delete-dialog'

type DataTableBulkActionsProps<TData extends RowData> = {
  table: Table<DataTableFeatures, TData>
}

export function DataTableBulkActions<TData extends RowData>({
  table,
}: DataTableBulkActionsProps<TData>) {
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const selectedRows = table.getFilteredSelectedRowModel().rows

  const handleBulkStatusChange = (status: 'active' | 'inactive') => {
    const selectedUsers = selectedRows.map((row) => row.original as User)
    table.resetRowSelection()
    toast.promise(sleep(2000), {
      loading: `${status === 'active' ? 'Activating' : 'Deactivating'} users...`,
      success: () =>
        `${status === 'active' ? 'Activated' : 'Deactivated'} ${selectedUsers.length} user${selectedUsers.length > 1 ? 's' : ''}`,
      error: `Error ${status === 'active' ? 'activating' : 'deactivating'} users`,
    })
  }

  const handleBulkInvite = () => {
    const selectedUsers = selectedRows.map((row) => row.original as User)
    table.resetRowSelection()
    toast.promise(sleep(2000), {
      loading: 'Inviting users...',
      success: () =>
        `Invited ${selectedUsers.length} user${selectedUsers.length > 1 ? 's' : ''}`,
      error: 'Error inviting users',
    })
  }

  return (
    <>
      <BulkActionsToolbar table={table} entityName='user'>
        <Tooltip>
          <DataTableBulkActionButton
            render={
              <TooltipTrigger
                render={
                  <Button
                    variant='outline'
                    size='icon'
                    onClick={handleBulkInvite}
                    className='size-8'
                    aria-label='Invite selected users'
                  />
                }
              />
            }
          >
            <Mail aria-hidden='true' />
            <span className='sr-only'>Invite selected users</span>
          </DataTableBulkActionButton>
          <TooltipContent>
            <p>Invite selected users</p>
          </TooltipContent>
        </Tooltip>

        <Tooltip>
          <DataTableBulkActionButton
            render={
              <TooltipTrigger
                render={
                  <Button
                    variant='outline'
                    size='icon'
                    onClick={() => handleBulkStatusChange('active')}
                    className='size-8'
                    aria-label='Activate selected users'
                  />
                }
              />
            }
          >
            <UserCheck aria-hidden='true' />
            <span className='sr-only'>Activate selected users</span>
          </DataTableBulkActionButton>
          <TooltipContent>
            <p>Activate selected users</p>
          </TooltipContent>
        </Tooltip>

        <Tooltip>
          <DataTableBulkActionButton
            render={
              <TooltipTrigger
                render={
                  <Button
                    variant='outline'
                    size='icon'
                    onClick={() => handleBulkStatusChange('inactive')}
                    className='size-8'
                    aria-label='Deactivate selected users'
                  />
                }
              />
            }
          >
            <UserX aria-hidden='true' />
            <span className='sr-only'>Deactivate selected users</span>
          </DataTableBulkActionButton>
          <TooltipContent>
            <p>Deactivate selected users</p>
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
                    aria-label='Delete selected users'
                  />
                }
              />
            }
          >
            <Trash2 aria-hidden='true' />
            <span className='sr-only'>Delete selected users</span>
          </DataTableBulkActionButton>
          <TooltipContent>
            <p>Delete selected users</p>
          </TooltipContent>
        </Tooltip>
      </BulkActionsToolbar>

      <UsersMultiDeleteDialog
        table={table}
        open={showDeleteConfirm}
        onOpenChange={setShowDeleteConfirm}
      />
    </>
  )
}
