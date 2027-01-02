import { useState } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { userEvent } from 'vitest/browser'
import { showSubmittedData } from '@/lib/show-submitted-data'
import { type Task } from '../data/schema'
import { TasksMutateDialog } from './tasks-mutate-dialog'

vi.mock('@/lib/show-submitted-data', () => ({ showSubmittedData: vi.fn() }))

const MOCK_TASK = {
  id: 'task-1',
  title: 'Existing task',
  status: 'in progress',
  label: 'feature',
  priority: 'medium',
} as const satisfies Task

describe('TasksMutateDialog', () => {
  beforeEach(() => vi.clearAllMocks())

  it('renders create title and description', async () => {
    const { getByRole, getByText } = await render(
      <TasksMutateDialog open onOpenChange={vi.fn()} />
    )

    const title = getByRole('heading', {
      level: 2,
      name: /Create Task/i,
    })
    const desc = getByText(/Add a new task/i)

    await expect.element(title).toBeInTheDocument()
    await expect.element(desc).toBeInTheDocument()
  })

  it('renders edit title, description, and prefilled title', async () => {
    const { getByRole, getByText } = await render(
      <TasksMutateDialog open onOpenChange={vi.fn()} currentRow={MOCK_TASK} />
    )

    const title = getByRole('heading', {
      level: 2,
      name: /Update Task/i,
    })
    const desc = getByText(/Update the task/i)

    const titleInput = getByRole('textbox', { name: /Title/i })
    const statusSelect = getByRole('combobox', { name: /Status/i })
    const labelRadio = getByRole('radio', {
      name: MOCK_TASK.label,
      exact: false,
    })
    const priorityRadio = getByRole('radio', {
      name: MOCK_TASK.priority,
      exact: false,
    })

    await expect.element(title).toBeInTheDocument()
    await expect.element(desc).toBeInTheDocument()
    await expect.element(titleInput).toHaveValue(MOCK_TASK.title)
    await expect
      .element(statusSelect)
      .toMatchTextContent(new RegExp(MOCK_TASK.status, 'i'))
    await expect.element(labelRadio).toBeChecked()
    await expect.element(priorityRadio).toBeChecked()
  })

  it('retains drafts across row refreshes but resets when the task changes', async () => {
    const edit = (task: Task) => (
      <TasksMutateDialog open onOpenChange={vi.fn()} currentRow={task} />
    )
    const screen = await render(edit(MOCK_TASK))
    const title = screen.getByRole('textbox', { name: 'Title' })
    await userEvent.fill(title, 'Unsaved edits')
    await screen.rerender(edit({ ...MOCK_TASK }))
    await expect.element(title).toHaveValue('Unsaved edits')
    await screen.rerender(
      edit({ ...MOCK_TASK, id: 'task-2', title: 'Other task' })
    )
    await expect.element(title).toHaveValue('Other task')
  })

  it('shows validation messages when submitting an empty form', async () => {
    const { getByRole, getByText } = await render(
      <TasksMutateDialog open onOpenChange={vi.fn()} />
    )

    const saveButton = getByRole('button', { name: /Save changes/i })
    await userEvent.click(saveButton)

    await expect.element(getByText(/Title is required.$/i)).toBeInTheDocument()
    await expect
      .element(getByText(/Please select a status.$/i))
      .toBeInTheDocument()
    for (const [name, error] of [
      ['Label', 'Please select a label.'],
      ['Priority', 'Please choose a priority.'],
    ] as const) {
      const message = getByText(error)
      await expect.element(message).toBeVisible()
      await expect
        .element(getByRole('radiogroup', { name }))
        .toHaveAttribute('aria-describedby', message.element().id)
    }
    for (const radio of getByRole('radio').elements()) {
      expect(radio).not.toHaveAttribute('aria-describedby')
    }

    await userEvent.fill(getByRole('textbox', { name: 'Title' }), 'New task')
    await userEvent.click(saveButton)
    const status = getByRole('combobox', { name: 'Status' })
    await expect.element(status).toHaveFocus()
    await userEvent.click(status)
    await userEvent.click(getByRole('option', { name: 'Todo' }))
    for (const name of ['Label', 'Priority']) {
      await userEvent.click(saveButton)
      await expect
        .element(getByRole('radiogroup', { name }).getByRole('radio').first())
        .toHaveFocus()
      await userEvent.keyboard(' ')
    }
  })

  it('submits create form and shows submitted data', async () => {
    const onOpenChange = vi.fn()
    const { getByRole } = await render(
      <TasksMutateDialog open onOpenChange={onOpenChange} />
    )

    const titleInput = getByRole('textbox', { name: /Title/i })
    await userEvent.fill(titleInput, 'New task title')

    const statusSelect = getByRole('combobox', { name: /Status/i })
    await userEvent.click(statusSelect)
    await userEvent.click(getByRole('option', { name: /Todo/i }))

    await userEvent.click(getByRole('radio', { name: /^Bug$/i }))
    await userEvent.click(getByRole('radio', { name: /^Low$/i }))

    const saveButton = getByRole('button', { name: /Save changes/i })
    await userEvent.click(saveButton)

    expect(onOpenChange).toHaveBeenCalledOnce()
    expect(onOpenChange).toHaveBeenCalledWith(false)

    expect(showSubmittedData).toHaveBeenCalledOnce()
    expect(showSubmittedData).toHaveBeenCalledWith({
      title: 'New task title',
      status: 'todo',
      label: 'bug',
      priority: 'low',
    })
  })

  it('closes when Close is clicked', async () => {
    const onOpenChange = vi.fn()
    const { getByRole } = await render(
      <TasksMutateDialog open onOpenChange={onOpenChange} />
    )

    const closeButtons = getByRole('dialog')
      .getByRole('button', {
        name: /Close/i,
      })
      .all()
    expect(closeButtons).toHaveLength(2)
    await userEvent.click(closeButtons[1])

    expect(onOpenChange).toHaveBeenCalledOnce()
    expect(onOpenChange).toHaveBeenCalledWith(false)
  })

  it('resets entered values when the dialog is closed and reopened', async () => {
    function Harness() {
      const [open, setOpen] = useState(true)
      return (
        <>
          <button type='button' onClick={() => setOpen(true)}>
            Reopen
          </button>
          <TasksMutateDialog open={open} onOpenChange={setOpen} />
        </>
      )
    }

    const { getByRole } = await render(<Harness />)

    const titleInput = getByRole('textbox', { name: /Title/i })
    await userEvent.fill(titleInput, 'Draft title')
    await expect.element(titleInput).toHaveValue('Draft title')

    const statusSelect = getByRole('combobox', { name: /Status/i })
    await userEvent.click(statusSelect)
    await userEvent.click(getByRole('option', { name: /Todo/i }))
    await expect.element(statusSelect).toMatchTextContent(/Todo/i)

    const labelRadio = getByRole('radio', { name: /^Documentation$/i })
    await userEvent.click(labelRadio)
    await expect.element(labelRadio).toBeChecked()

    const priorityRadio = getByRole('radio', { name: /^High$/i })
    await userEvent.click(priorityRadio)
    await expect.element(priorityRadio).toBeChecked()

    const closeButtons = getByRole('dialog')
      .getByRole('button', {
        name: /Close/i,
      })
      .all()
    await userEvent.click(closeButtons[0])

    const reopenButton = getByRole('button', { name: /Reopen/i })
    await userEvent.click(reopenButton)

    await expect.element(titleInput).toHaveValue('')
    await expect.element(statusSelect).not.toMatchTextContent(/Todo/i)
    await expect.element(labelRadio).not.toBeChecked()
    await expect.element(priorityRadio).not.toBeChecked()
  })

  it('reopens the same row with the last saved title and label, preserving both during the next save', async () => {
    const saved = vi.fn()
    function Harness() {
      const [task, setTask] = useState<Task>(MOCK_TASK)
      const [open, setOpen] = useState(true)
      return (
        <>
          <button type='button' onClick={() => setOpen(true)}>
            Reopen
          </button>
          <TasksMutateDialog
            currentRow={task}
            open={open}
            onOpenChange={setOpen}
            onSave={(changes) => {
              setTask({ ...task, ...changes })
              saved(changes)
            }}
          />
        </>
      )
    }

    const screen = await render(<Harness />)
    const title = screen.getByRole('textbox', { name: 'Title' })
    const bug = screen.getByRole('radio', { name: 'Bug' })
    const save = screen.getByRole('button', { name: 'Save changes' })
    await userEvent.fill(title, '   ')
    await userEvent.click(save)
    await expect.element(screen.getByText('Title is required.')).toBeVisible()
    expect(saved).not.toHaveBeenCalled()
    await userEvent.fill(title, 'Updated task')
    await userEvent.click(bug)
    await userEvent.click(save)
    await expect.element(screen.getByRole('dialog')).not.toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Reopen' }))
    await expect.element(title).toHaveValue('Updated task')
    await expect.element(bug).toBeChecked()
    await userEvent.click(screen.getByRole('radio', { name: 'High' }))
    await userEvent.click(save)
    expect(saved).toHaveBeenLastCalledWith({
      title: 'Updated task',
      status: MOCK_TASK.status,
      label: 'bug',
      priority: 'high',
    })
  })

  it('preselects and submits critical priority tasks without losing enum values', async () => {
    const onSave = vi.fn()
    const criticalTask: Task = {
      id: 'TASK-9001',
      title: 'Production incident',
      status: 'in progress',
      label: 'bug',
      priority: 'critical',
    }
    const { getByRole } = await render(
      <TasksMutateDialog
        open
        onOpenChange={vi.fn()}
        currentRow={criticalTask}
        onSave={onSave}
      />
    )

    const criticalRadio = getByRole('radio', { name: /^Critical$/i })
    await expect.element(criticalRadio).toBeChecked()
    await userEvent.click(getByRole('button', { name: 'Save changes' }))
    expect(onSave).toHaveBeenCalledExactlyOnceWith({
      title: criticalTask.title,
      status: criticalTask.status,
      label: criticalTask.label,
      priority: criticalTask.priority,
    })
  })
})
