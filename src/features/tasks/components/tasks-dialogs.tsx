import { useEffect, useRef } from 'react'
import { showSubmittedData } from '@/lib/show-submitted-data'
import { ConfirmDialog } from '@/components/confirm-dialog'
import { useTasksStore } from '../data/tasks-store'
import { TasksImportDialog } from './tasks-import-dialog'
import { TasksMutateDrawer } from './tasks-mutate-drawer'
import { useTasks } from './tasks-provider'

export function TasksDialogs() {
  const {
    open,
    setOpen,
    currentRow,
    setCurrentRow,
    defaultStatus,
    setDefaultStatus,
  } = useTasks()
  const createTask = useTasksStore((s) => s.createTask)
  const updateTask = useTasksStore((s) => s.updateTask)
  const deleteTask = useTasksStore((s) => s.deleteTask)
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
        key={`task-create-${defaultStatus ?? 'none'}`}
        open={open === 'create'}
        defaultStatus={defaultStatus}
        onSave={(data) => {
          createTask(data)
        }}
        onOpenChange={(nextOpen) => {
          setOpen(nextOpen ? 'create' : null)
          if (!nextOpen) setDefaultStatus(undefined)
        }}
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
            onSave={(data) => {
              updateTask(currentRow.id, data)
            }}
          />

          <ConfirmDialog
            key={`task-delete-${currentRow.id}`}
            destructive
            agentConfirm={`Deletes task ${currentRow.id}`}
            open={open === 'delete'}
            onOpenChange={(nextOpen) => setOpen(nextOpen ? 'delete' : null)}
            onOpenChangeComplete={clearRowWhenIdle}
            handleConfirm={() => {
              deleteTask(currentRow.id)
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
