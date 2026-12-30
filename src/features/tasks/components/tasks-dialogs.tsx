import { useEffect, useRef } from 'react'
import { showSubmittedData } from '@/lib/show-submitted-data'
import { ConfirmDialog } from '@/components/confirm-dialog'
import { TasksImportDialog } from './tasks-import-dialog'
import { TasksMutateDrawer } from './tasks-mutate-drawer'
import { useTasks } from './tasks-provider'

export function TasksDialogs() {
  const { open, setOpen, currentRow, setCurrentRow } = useTasks()
  const openRef = useRef(open)
  useEffect(() => {
    openRef.current = open
  }, [open])

  const clearRowWhenIdle = (nextOpen: boolean) => {
    if (
      !nextOpen &&
      openRef.current !== 'update' &&
      openRef.current !== 'delete'
    ) {
      setCurrentRow(null)
    }
  }

  return (
    <>
      <TasksMutateDrawer
        key='task-create'
        open={open === 'create'}
        onOpenChange={(nextOpen) => setOpen(nextOpen ? 'create' : null)}
      />

      <TasksImportDialog
        key='tasks-import'
        open={open === 'import'}
        onOpenChange={(nextOpen) => setOpen(nextOpen ? 'import' : null)}
      />

      {currentRow && (
        <>
          <TasksMutateDrawer
            key={`task-update-${currentRow.id}`}
            open={open === 'update'}
            onOpenChange={(nextOpen) => setOpen(nextOpen ? 'update' : null)}
            onOpenChangeComplete={clearRowWhenIdle}
            currentRow={currentRow}
          />

          <ConfirmDialog
            key={`task-delete-${currentRow.id}`}
            destructive
            agentConfirm={`Deletes task ${currentRow.id}`}
            open={open === 'delete'}
            onOpenChange={(nextOpen) => setOpen(nextOpen ? 'delete' : null)}
            onOpenChangeComplete={clearRowWhenIdle}
            handleConfirm={() => {
              setOpen(null)
              showSubmittedData(
                currentRow,
                'The following task has been deleted:'
              )
            }}
            className='max-w-md'
            title={`Delete this task: ${currentRow.id} ?`}
            desc={
              <>
                You are about to delete a task with the ID{' '}
                <strong>{currentRow.id}</strong>. <br />
                This action cannot be undone.
              </>
            }
            confirmText='Delete'
          />
        </>
      )}
    </>
  )
}
