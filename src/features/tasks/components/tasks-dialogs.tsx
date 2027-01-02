import { useEffect, useRef, useState } from 'react'
import { toast } from '@/components/ui/toast'
import { ConfirmDialog } from '@/components/confirm-dialog'
import { useTasksStore } from '../data/tasks-store'
import { TasksImportDialog } from './tasks-import-dialog'
import { TasksMutateDialog } from './tasks-mutate-dialog'
import { useTasks } from './tasks-provider'

function taskMenus() {
  return Array.from(
    document.querySelectorAll<HTMLButtonElement>('#content [data-task-menu]')
  )
}

function focusAfterDelete(index: number) {
  const menus = taskMenus()
  const target =
    menus[index] ?? menus[index - 1] ?? document.getElementById('create-task')
  target?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  return target
}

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
  const [deletedIndex, setDeletedIndex] = useState<number>()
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
      setDeletedIndex(undefined)
    }
  }

  return (
    <>
      <TasksMutateDialog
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
          <TasksMutateDialog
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
            finalFocus={
              deletedIndex === undefined
                ? undefined
                : () => focusAfterDelete(deletedIndex)
            }
            onOpenChange={(nextOpen) => setOpen(nextOpen ? 'delete' : null)}
            onOpenChangeComplete={clearRowWhenIdle}
            handleConfirm={() => {
              setDeletedIndex(
                taskMenus().findIndex(
                  (menu) => menu.dataset.taskMenu === currentRow.id
                )
              )
              deleteTask(currentRow.id)
              setOpen(null)
              toast.success(`Deleted ${currentRow.id}`)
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
