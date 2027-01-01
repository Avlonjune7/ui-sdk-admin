'use client'

import * as React from 'react'
import {
  TreeItemCheckbox as ItemCheckbox,
  TreeItemLabel as ItemLabel,
} from '@ui-sdk/react/tree'
import { CheckIcon, MinusIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

export {
  Tree,
  TreeGroup,
  TreeItem,
  TreeItemIndicator,
  TreeItems,
  createTreeController,
  treeFromPaths,
  type TreeItemData,
} from '@ui-sdk/react/tree'

export function TreeItemLabel({
  className,
  ...props
}: React.ComponentProps<typeof ItemLabel>) {
  return (
    <ItemLabel
      className={cn(
        'h-auto min-h-7.5 wrap-anywhere whitespace-normal pointer-coarse:min-h-11',
        className
      )}
      {...props}
    />
  )
}

// web.css styles the branch indicator but has no tree-checkbox rule.
export function TreeItemCheckbox({
  className,
  ...props
}: React.ComponentProps<typeof ItemCheckbox>) {
  return (
    <ItemCheckbox
      className={cn(
        'inline-flex size-4 shrink-0 items-center justify-center rounded-sm border border-control bg-card text-primary-foreground data-[indeterminate]:border-primary data-[indeterminate]:bg-primary data-checked:border-primary data-checked:bg-primary',
        className
      )}
      {...props}
    >
      {({ checked }) =>
        checked === 'indeterminate' ? (
          <MinusIcon className='size-3' aria-hidden='true' />
        ) : checked ? (
          <CheckIcon className='size-3' aria-hidden='true' />
        ) : null
      }
    </ItemCheckbox>
  )
}
