import { useEffect, useRef } from 'react'
import { UsersActionDialog } from './users-action-dialog'
import { UsersDeleteDialog } from './users-delete-dialog'
import { UsersInviteDialog } from './users-invite-dialog'
import { useUsers } from './users-provider'

export function UsersDialogs() {
  const { open, setOpen, currentRow, setCurrentRow } = useUsers()
  const openRef = useRef(open)
  useEffect(() => {
    openRef.current = open
  }, [open])

  const clearRowWhenIdle = (nextOpen: boolean) => {
    if (
      !nextOpen &&
      openRef.current !== 'edit' &&
      openRef.current !== 'delete'
    ) {
      setCurrentRow(null)
    }
  }

  return (
    <>
      <UsersActionDialog
        key='user-add'
        open={open === 'add'}
        onOpenChange={(nextOpen) => setOpen(nextOpen ? 'add' : null)}
      />

      <UsersInviteDialog
        key='user-invite'
        open={open === 'invite'}
        onOpenChange={(nextOpen) => setOpen(nextOpen ? 'invite' : null)}
      />

      {currentRow && (
        <>
          <UsersActionDialog
            key={`user-edit-${currentRow.id}`}
            open={open === 'edit'}
            onOpenChange={(nextOpen) => setOpen(nextOpen ? 'edit' : null)}
            onOpenChangeComplete={clearRowWhenIdle}
            currentRow={currentRow}
          />

          <UsersDeleteDialog
            key={`user-delete-${currentRow.id}`}
            open={open === 'delete'}
            onOpenChange={(nextOpen) => setOpen(nextOpen ? 'delete' : null)}
            onOpenChangeComplete={clearRowWhenIdle}
            currentRow={currentRow}
          />
        </>
      )}
    </>
  )
}
