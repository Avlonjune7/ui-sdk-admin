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
import { HoverCard, HoverCardContent, HoverCardTrigger } from './hover-card'
import {
  Meter,
  MeterIndicator,
  MeterLabel,
  MeterTrack,
  MeterValue,
} from './meter'
import {
  NumberInput,
  NumberInputControl,
  NumberInputDecrement,
  NumberInputGroup,
  NumberInputIncrement,
} from './number-input'
import {
  Progress,
  ProgressIndicator,
  ProgressLabel,
  ProgressTrack,
  ProgressValue,
} from './progress'
import { SegmentedControl, SegmentedControlItem } from './segmented-control'
import {
  Stepper,
  StepperIndicator,
  StepperItem,
  StepperList,
  StepperNext,
  StepperPanel,
  StepperPrevious,
  StepperSeparator,
  StepperTitle,
  StepperTrigger,
} from './stepper'
import {
  Timeline,
  TimelineConnector,
  TimelineDescription,
  TimelineItem,
  TimelineMarker,
  TimelineTime,
  TimelineTitle,
} from './timeline'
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

  it('switches SegmentedControl options via click and arrow keys', async () => {
    const onValueChange = vi.fn()
    const screen = await render(
      <SegmentedControl
        aria-label='Task view'
        defaultValue='table'
        onValueChange={onValueChange}
      >
        <SegmentedControlItem value='table'>Table</SegmentedControlItem>
        <SegmentedControlItem value='board'>Board</SegmentedControlItem>
      </SegmentedControl>
    )

    const tableRadio = screen.getByRole('radio', { name: 'Table' })
    const boardRadio = screen.getByRole('radio', { name: 'Board' })
    await expect.element(tableRadio).toBeChecked()

    await userEvent.click(boardRadio)
    await expect.element(boardRadio).toBeChecked()
    expect(onValueChange.mock.calls.at(-1)?.[0]).toBe('board')

    boardRadio.element().focus()
    await userEvent.keyboard('{ArrowLeft}')
    await expect.element(tableRadio).toBeChecked()
  })

  it('exposes accessible Progress and Meter readings', async () => {
    const screen = await render(
      <div>
        <Progress value={75}>
          <ProgressLabel>Checklist completion</ProgressLabel>
          <ProgressValue />
          <ProgressTrack>
            <ProgressIndicator />
          </ProgressTrack>
        </Progress>
        <Meter value={46} max={50} format={{ style: 'unit', unit: 'gigabyte' }}>
          <MeterLabel>Artifact storage</MeterLabel>
          <MeterValue />
          <MeterTrack>
            <MeterIndicator tone='warning' />
          </MeterTrack>
        </Meter>
      </div>
    )

    await expect
      .element(
        screen.getByRole('progressbar', { name: 'Checklist completion' })
      )
      .toHaveAttribute('aria-valuenow', '75')
    await expect
      .element(screen.getByRole('meter', { name: 'Artifact storage' }))
      .toHaveAttribute('aria-valuenow', '46')
  })

  it('navigates Timeline events with roving arrow focus', async () => {
    const screen = await render(
      <Timeline aria-label='Task activity'>
        <TimelineItem value='created' status='complete'>
          <TimelineMarker />
          <TimelineConnector />
          <TimelineTitle>Task created</TimelineTitle>
          <TimelineTime dateTime='2026-10-01'>Oct 1</TimelineTime>
          <TimelineDescription>Added to sprint backlog.</TimelineDescription>
        </TimelineItem>
        <TimelineItem value='review' status='current'>
          <TimelineMarker />
          <TimelineConnector />
          <TimelineTitle>In code review</TimelineTitle>
          <TimelineTime dateTime='2026-10-03'>Oct 3</TimelineTime>
          <TimelineDescription>Awaiting verification.</TimelineDescription>
        </TimelineItem>
      </Timeline>
    )

    const currentItem = screen.getByRole('listitem', { name: 'In code review' })
    await expect.element(currentItem).toHaveAttribute('aria-current', 'step')
    currentItem.element().focus()
    await userEvent.keyboard('{ArrowUp}')
    await expect
      .element(screen.getByRole('listitem', { name: 'Task created' }))
      .toHaveFocus()
  })

  it('advances Stepper linearly with Next and Previous controls', async () => {
    const screen = await render(
      <Stepper aria-label='Plan upgrade'>
        <StepperList>
          <StepperItem value='plan'>
            <StepperTrigger>
              <StepperIndicator>1</StepperIndicator>
            </StepperTrigger>
            <StepperTitle>Select Plan</StepperTitle>
            <StepperSeparator />
          </StepperItem>
          <StepperItem value='confirm'>
            <StepperTrigger>
              <StepperIndicator>2</StepperIndicator>
            </StepperTrigger>
            <StepperTitle>Confirm</StepperTitle>
          </StepperItem>
        </StepperList>
        <StepperPanel value='plan'>Choose tier</StepperPanel>
        <StepperPanel value='confirm'>Review billing</StepperPanel>
        <div>
          <StepperPrevious>Back</StepperPrevious>
          <StepperNext>Next</StepperNext>
        </div>
      </Stepper>
    )

    await expect.element(screen.getByText('Choose tier')).toBeVisible()
    await expect
      .element(screen.getByRole('button', { name: 'Back' }))
      .toHaveAttribute('aria-disabled', 'true')

    await userEvent.click(screen.getByRole('button', { name: 'Next' }))
    await expect.element(screen.getByText('Review billing')).toBeVisible()
    await expect
      .element(screen.getByRole('button', { name: 'Confirm' }))
      .toHaveAttribute('aria-current', 'step')
  })

  it('opens HoverCard preview on link hover and dismisses on Escape', async () => {
    const screen = await render(
      <HoverCard delay={0} closeDelay={0}>
        <HoverCardTrigger href='#task-1001'>TASK-1001</HoverCardTrigger>
        <HoverCardContent>
          <p>Assigned to Alice Chen</p>
        </HoverCardContent>
      </HoverCard>
    )

    const link = screen.getByRole('link', { name: 'TASK-1001' })
    await userEvent.hover(link)
    await expect
      .element(screen.getByText('Assigned to Alice Chen'))
      .toBeVisible()

    link.element().focus()
    await userEvent.keyboard('{Escape}')
    await expect
      .element(screen.getByText('Assigned to Alice Chen'))
      .not.toBeInTheDocument()
  })
})
