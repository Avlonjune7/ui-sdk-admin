'use client'

import * as React from 'react'
import * as FileInputPrimitive from '@ui-sdk/react/file-input'
import { XIcon } from 'lucide-react'
import { cn } from '@/lib/utils'
import { buttonVariants } from '@/components/ui/button'

const createFileInputController = FileInputPrimitive.createFileInputController
const formatFileSize = FileInputPrimitive.formatFileSize

function FileInput({
  className,
  ...props
}: React.ComponentProps<typeof FileInputPrimitive.FileInput>) {
  return (
    <FileInputPrimitive.FileInput
      className={cn('flex flex-col gap-3', className)}
      {...props}
    />
  )
}

function FileInputDropzone({
  className,
  ...props
}: React.ComponentProps<typeof FileInputPrimitive.FileInputDropzone>) {
  return (
    <FileInputPrimitive.FileInputDropzone
      className={cn(
        'flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-border bg-card p-6 text-center transition-colors data-drag-reject:border-destructive data-drag-reject:bg-destructive-soft/40 data-dragging:border-ring data-dragging:bg-accent/50 data-disabled:opacity-50',
        className
      )}
      {...props}
    />
  )
}

function FileInputTrigger({
  className,
  ...props
}: React.ComponentProps<typeof FileInputPrimitive.FileInputTrigger>) {
  return (
    <FileInputPrimitive.FileInputTrigger
      className={cn(
        buttonVariants({ variant: 'outline', size: 'sm' }),
        className
      )}
      {...props}
    />
  )
}

function FileInputList({
  className,
  ...props
}: React.ComponentProps<typeof FileInputPrimitive.FileInputList>) {
  return (
    <FileInputPrimitive.FileInputList
      className={cn('flex flex-col gap-2 outline-none', className)}
      {...props}
    />
  )
}

function FileInputItem({
  className,
  ...props
}: React.ComponentProps<typeof FileInputPrimitive.FileInputItem>) {
  return (
    <FileInputPrimitive.FileInputItem
      className={cn(
        'flex items-center justify-between gap-3 rounded-lg border bg-card px-3 py-2 text-sm outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring data-disabled:opacity-50',
        className
      )}
      {...props}
    />
  )
}

function FileInputItemRemove({
  className,
  children,
  ...props
}: React.ComponentProps<typeof FileInputPrimitive.FileInputItemRemove>) {
  return (
    <FileInputPrimitive.FileInputItemRemove
      className={cn(
        'inline-flex size-7 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground disabled:pointer-events-none disabled:opacity-50 data-disabled:pointer-events-none data-disabled:opacity-50',
        className
      )}
      {...props}
    >
      {children ?? <XIcon className='size-4' aria-hidden='true' />}
    </FileInputPrimitive.FileInputItemRemove>
  )
}

export {
  FileInput,
  FileInputDropzone,
  FileInputItem,
  FileInputItemRemove,
  FileInputList,
  FileInputTrigger,
  createFileInputController,
  formatFileSize,
}
