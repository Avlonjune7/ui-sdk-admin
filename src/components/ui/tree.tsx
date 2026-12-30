'use client'

import * as React from 'react'
import * as TreePrimitive from '@ui-sdk/react/tree'
import { CheckIcon, ChevronRightIcon, MinusIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

const Tree = TreePrimitive.Tree
const TreeItems = TreePrimitive.TreeItems
const createTreeController = TreePrimitive.createTreeController
const treeFromPaths = TreePrimitive.treeFromPaths

function TreeItem({
  className,
  ...props
}: React.ComponentProps<typeof TreePrimitive.TreeItem>) {
  return (
    <TreePrimitive.TreeItem
      className={cn('outline-none', className)}
      {...props}
    />
  )
}

function TreeItemLabel({
  className,
  ...props
}: React.ComponentProps<typeof TreePrimitive.TreeItemLabel>) {
  return (
    <TreePrimitive.TreeItemLabel
      className={cn(
        "flex items-center gap-1.5 rounded-md px-2 py-1.5 text-sm transition-colors select-none hover:bg-accent hover:text-accent-foreground data-[selected]:bg-accent data-[selected]:font-medium data-[selected]:text-accent-foreground data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 [[data-slot=tree-item]:focus-visible>&]:ring-2 [[data-slot=tree-item]:focus-visible>&]:ring-ring",
        className
      )}
      {...props}
    />
  )
}

function TreeItemIndicator({
  className,
  children,
  ...props
}: React.ComponentProps<typeof TreePrimitive.TreeItemIndicator>) {
  return (
    <TreePrimitive.TreeItemIndicator
      className={cn(
        'inline-flex size-4 shrink-0 items-center justify-center text-muted-foreground transition-transform duration-150 data-expanded:rotate-90',
        className
      )}
      {...props}
    >
      {children ?? (
        <ChevronRightIcon
          className='size-4 rtl:rotate-180'
          aria-hidden='true'
        />
      )}
    </TreePrimitive.TreeItemIndicator>
  )
}

function TreeItemCheckbox({
  className,
  ...props
}: React.ComponentProps<typeof TreePrimitive.TreeItemCheckbox>) {
  return (
    <TreePrimitive.TreeItemCheckbox
      className={cn(
        'group/tree-check inline-flex size-4 shrink-0 items-center justify-center rounded-sm border border-control bg-card text-primary-foreground transition-colors data-[indeterminate]:border-primary data-[indeterminate]:bg-primary data-checked:border-primary data-checked:bg-primary',
        className
      )}
      {...props}
    >
      <CheckIcon
        className='hidden size-3 group-data-checked/tree-check:block'
        aria-hidden='true'
      />
      <MinusIcon
        className='hidden size-3 group-data-[indeterminate]/tree-check:block'
        aria-hidden='true'
      />
    </TreePrimitive.TreeItemCheckbox>
  )
}

function TreeGroup({
  className,
  ...props
}: React.ComponentProps<typeof TreePrimitive.TreeGroup>) {
  return (
    <TreePrimitive.TreeGroup className={cn('ps-4', className)} {...props} />
  )
}

type TreeItemData = TreePrimitive.TreeItemData

export {
  Tree,
  TreeGroup,
  TreeItem,
  TreeItemCheckbox,
  TreeItemIndicator,
  TreeItemLabel,
  TreeItems,
  createTreeController,
  treeFromPaths,
  type TreeItemData,
}
