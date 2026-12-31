import { format } from 'date-fns'
import { Link } from '@tanstack/react-router'
import { type ColumnDef } from '@tanstack/react-table'
import { Badge } from '@/components/ui/badge'
import { Checkbox } from '@/components/ui/checkbox'
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from '@/components/ui/hover-card'
import {
  type DataTableFeatures,
  DataTableColumnHeader,
} from '@/components/data-table'
import { labels, priorities, statuses } from '../data/data'
import { type Task } from '../data/schema'
import { DataTableRowActions } from './data-table-row-actions'

export const tasksColumns: ColumnDef<DataTableFeatures, Task>[] = [
  {
    id: 'select',
    header: ({ table }) => (
      <Checkbox
        checked={
          table.getIsAllPageRowsSelected() ||
          (table.getIsSomePageRowsSelected() && 'indeterminate')
        }
        onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
        aria-label='Select all'
        className='translate-y-0.5'
      />
    ),
    cell: ({ row }) => (
      <Checkbox
        checked={row.getIsSelected()}
        onCheckedChange={(value) => row.toggleSelected(!!value)}
        aria-label={`Select row ${row.original.id}`}
        className='translate-y-0.5'
      />
    ),
    enableSorting: false,
    enableHiding: false,
  },
  {
    accessorKey: 'id',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Task' />
    ),
    cell: ({ row }) => {
      const task = row.original
      if (!task.assignee && !task.description) {
        return <div className='w-20'>{task.id}</div>
      }
      return (
        <div className='w-20'>
          <HoverCard delay={250} closeDelay={120}>
            <HoverCardTrigger
              render={
                <Link
                  to='/tasks/$taskId'
                  params={{ taskId: task.id }}
                  search
                  className='font-medium hover:underline'
                />
              }
            >
              {task.id}
            </HoverCardTrigger>
            <HoverCardContent className='w-72'>
              <div className='space-y-1.5'>
                <div className='flex items-center justify-between gap-2'>
                  <span className='text-xs font-semibold text-muted-foreground'>
                    {task.id}
                  </span>
                  {task.assignee && (
                    <Badge variant='secondary'>{task.assignee}</Badge>
                  )}
                </div>
                <p className='text-sm leading-snug font-medium'>{task.title}</p>
                {task.description && (
                  <p className='line-clamp-2 text-xs text-muted-foreground'>
                    {task.description}
                  </p>
                )}
                {task.dueDate && (
                  <p className='pt-1 text-[11px] text-muted-foreground tabular-nums'>
                    Due {format(task.dueDate, 'MMM d, yyyy')}
                  </p>
                )}
              </div>
            </HoverCardContent>
          </HoverCard>
        </div>
      )
    },
    enableSorting: false,
    enableHiding: false,
  },
  {
    accessorKey: 'title',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Title' />
    ),
    meta: {
      className: 'ps-1 max-w-0 w-2/3',
      tdClassName: 'ps-4',
    },
    cell: ({ row }) => {
      const label = labels.find((label) => label.value === row.original.label)

      return (
        <div className='flex space-x-2'>
          {label && <Badge variant='outline'>{label.label}</Badge>}
          <span className='truncate'>{row.getValue('title')}</span>
        </div>
      )
    },
  },
  {
    accessorKey: 'status',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Status' />
    ),
    meta: { className: 'ps-1', tdClassName: 'ps-4' },
    cell: ({ row }) => {
      const status = statuses.find(
        (status) => status.value === row.getValue('status')
      )

      if (!status) {
        return null
      }

      return (
        <div className='w-25'>
          <Badge variant='outline' className={status.className}>
            {status.icon && <status.icon />}
            {status.label}
          </Badge>
        </div>
      )
    },
    filterFn: (row, id, value) => {
      return value.includes(row.getValue(id))
    },
  },
  {
    accessorKey: 'priority',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Priority' />
    ),
    meta: { className: 'ps-1', tdClassName: 'ps-3' },
    cell: ({ row }) => {
      const priority = priorities.find(
        (priority) => priority.value === row.getValue('priority')
      )

      if (!priority) {
        return null
      }

      return (
        <div className='flex items-center gap-2'>
          {priority.icon && (
            <priority.icon className='size-4 text-muted-foreground' />
          )}
          <span>{priority.label}</span>
        </div>
      )
    },
    filterFn: (row, id, value) => {
      return value.includes(row.getValue(id))
    },
  },
  {
    id: 'actions',
    cell: ({ row }) => <DataTableRowActions row={row} />,
  },
]
