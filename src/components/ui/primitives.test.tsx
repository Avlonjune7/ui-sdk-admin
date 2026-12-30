import { createAgent } from '@ui-sdk/react/agent'
import { describe, expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { userEvent } from 'vitest/browser'
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from './breadcrumb'
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxLabel,
  ComboboxList,
} from './combobox'
import {
  createFileInputController,
  FileInput,
  FileInputDropzone,
  FileInputItem,
  FileInputItemRemove,
  FileInputList,
  FileInputTrigger,
  formatFileSize,
} from './file-input'
import {
  NumberInput,
  NumberInputControl,
  NumberInputDecrement,
  NumberInputGroup,
  NumberInputIncrement,
} from './number-input'
import {
  Tree,
  TreeGroup,
  TreeItem,
  TreeItemCheckbox,
  TreeItemIndicator,
  TreeItemLabel,
} from './tree'

const agent = createAgent()

describe('Admin UI SDK extended primitives', () => {
  it('renders semantic Breadcrumb with custom render prop and current page', async () => {
    const screen = await render(
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink render={<a href='/users' />}>Users</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>Permissions</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
    )

    await expect
      .element(screen.getByRole('navigation', { name: 'Breadcrumb' }))
      .toBeVisible()
    await expect
      .element(screen.getByRole('link', { name: 'Users' }))
      .toHaveAttribute('href', '/users')
    await expect
      .element(screen.getByText('Permissions'))
      .toHaveAttribute('aria-current', 'page')
  })

  it('filters and selects options in Combobox', async () => {
    const onValueChange = vi.fn()
    const screen = await render(
      <Combobox onValueChange={onValueChange}>
        <ComboboxLabel>Assignee</ComboboxLabel>
        <ComboboxInput placeholder='Search user...' />
        <ComboboxContent>
          <ComboboxEmpty>No users found.</ComboboxEmpty>
          <ComboboxList>
            <ComboboxItem value='alice' label='Alice Chen'>
              Alice Chen
            </ComboboxItem>
            <ComboboxItem value='bob' label='Bob Vance'>
              Bob Vance
            </ComboboxItem>
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    )

    const input = screen.getByRole('combobox', { name: 'Assignee' })
    await userEvent.fill(input, 'Bob')
    await userEvent.click(screen.getByRole('option', { name: 'Bob Vance' }))

    expect(onValueChange).toHaveBeenCalled()
    expect(onValueChange.mock.calls[0]?.[0]).toBe('bob')
    await expect.element(input).toHaveValue('Bob Vance')
  })

  it('steps and clamps NumberInput within bounds', async () => {
    const onValueChange = vi.fn()
    const screen = await render(
      <NumberInput
        defaultValue={2}
        min={1}
        max={3}
        onValueChange={onValueChange}
      >
        <NumberInputGroup>
          <NumberInputDecrement />
          <NumberInputControl aria-label='Quota' />
          <NumberInputIncrement />
        </NumberInputGroup>
      </NumberInput>
    )

    const inc = screen.getByRole('button', { name: 'Increase' })
    await userEvent.click(inc)
    const lastCall =
      onValueChange.mock.calls[onValueChange.mock.calls.length - 1]
    expect(lastCall?.[0]).toBe(3)
    await expect.element(inc).toBeDisabled()
  })

  it('accepts files via FileInput controller and removes them', async () => {
    const controller = createFileInputController()
    const screen = await render(
      <FileInput multiple controller={controller}>
        <FileInputDropzone>
          <FileInputTrigger>Browse files</FileInputTrigger>
        </FileInputDropzone>
        <FileInputList aria-label='Selected files'>
          <FileInputItem>
            {({ file }) => (
              <>
                <span>{file.name}</span>
                <span>{formatFileSize(file.size)}</span>
                <FileInputItemRemove />
              </>
            )}
          </FileInputItem>
        </FileInputList>
      </FileInput>
    )

    controller.addFiles([
      new File(['hello'], 'report.csv', { type: 'text/csv' }),
    ])
    await expect.element(screen.getByText('report.csv')).toBeVisible()
    await userEvent.click(
      screen.getByRole('button', { name: 'Remove report.csv' })
    )
    expect(controller.getValue()).toHaveLength(0)
  })

  it('supports hierarchical checkable Tree for RBAC permissions and passes agent snapshot', async () => {
    const onCheckedChange = vi.fn()
    const screen = await render(
      <Tree
        aria-label='Role permissions'
        checkable
        defaultExpanded={['users']}
        onCheckedChange={onCheckedChange}
      >
        <TreeItem value='users'>
          <TreeItemLabel>
            <TreeItemIndicator />
            <TreeItemCheckbox />
            <span>Users</span>
          </TreeItemLabel>
          <TreeGroup>
            <TreeItem value='users:read'>
              <TreeItemLabel>
                <TreeItemCheckbox />
                <span>Read users</span>
              </TreeItemLabel>
            </TreeItem>
            <TreeItem value='users:write'>
              <TreeItemLabel>
                <TreeItemCheckbox />
                <span>Write users</span>
              </TreeItemLabel>
            </TreeItem>
          </TreeGroup>
        </TreeItem>
      </Tree>
    )

    const snapshot = agent.snapshot().filter((e) => !e.offPage)
    expect(snapshot.length).toBeGreaterThan(0)

    const readItem = screen.getByRole('treeitem', { name: 'Read users' })
    readItem.element().focus()
    await userEvent.keyboard(' ')
    expect(onCheckedChange).toHaveBeenCalled()
    const lastCheckedCall =
      onCheckedChange.mock.calls[onCheckedChange.mock.calls.length - 1]
    expect(lastCheckedCall?.[0]).toContain('users:read')
  })
})
