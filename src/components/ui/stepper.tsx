'use client'

import * as React from 'react'
import {
  Stepper as StepperPrimitive,
  StepperDescription as StepperDescriptionPrimitive,
  StepperIndicator as StepperIndicatorPrimitive,
  StepperItem as StepperItemPrimitive,
  StepperList as StepperListPrimitive,
  StepperNext as StepperNextPrimitive,
  StepperPanel as StepperPanelPrimitive,
  StepperPrevious as StepperPreviousPrimitive,
  StepperSeparator as StepperSeparatorPrimitive,
  StepperTitle as StepperTitlePrimitive,
  StepperTrigger as StepperTriggerPrimitive,
  createStepperController,
} from '@ui-sdk/react/stepper'
import { cn } from '@/lib/utils'
import { buttonVariants } from '@/components/ui/button'

function Stepper({
  className,
  ...props
}: React.ComponentProps<typeof StepperPrimitive>) {
  return (
    <StepperPrimitive
      data-slot='stepper'
      className={cn('flex w-full flex-col gap-4', className)}
      {...props}
    />
  )
}

function StepperList({
  className,
  ...props
}: React.ComponentProps<typeof StepperListPrimitive>) {
  return (
    <StepperListPrimitive
      data-slot='stepper-list'
      className={cn(
        'flex w-full items-center gap-2 overflow-x-auto py-1 data-vertical:flex-col data-vertical:items-stretch data-vertical:gap-3',
        className
      )}
      {...props}
    />
  )
}

function StepperItem({
  className,
  ...props
}: React.ComponentProps<typeof StepperItemPrimitive>) {
  return (
    <StepperItemPrimitive
      data-slot='stepper-item'
      className={cn(
        'group/stepper-item flex flex-1 items-center gap-2 last:flex-none data-disabled:opacity-50 data-vertical:flex-col data-vertical:items-start',
        className
      )}
      {...props}
    />
  )
}

function StepperTrigger({
  className,
  ...props
}: React.ComponentProps<typeof StepperTriggerPrimitive>) {
  return (
    <StepperTriggerPrimitive
      data-slot='stepper-trigger'
      className={cn(
        'inline-flex shrink-0 items-center gap-2 rounded-md p-1 text-start outline-none focus-visible:ring-2 focus-visible:ring-ring',
        className
      )}
      {...props}
    />
  )
}

function StepperIndicator({
  className,
  ...props
}: React.ComponentProps<typeof StepperIndicatorPrimitive>) {
  return (
    <StepperIndicatorPrimitive
      data-slot='stepper-indicator'
      className={cn(
        'inline-flex size-7 shrink-0 items-center justify-center rounded-full border bg-card text-xs font-semibold text-muted-foreground transition-colors data-[complete]:border-primary data-[complete]:bg-primary data-[complete]:text-primary-foreground data-[current]:border-primary data-[current]:text-foreground data-[current]:ring-2 data-[current]:ring-ring/25 [&_svg]:size-3.5',
        className
      )}
      {...props}
    />
  )
}

function StepperTitle({
  className,
  ...props
}: React.ComponentProps<typeof StepperTitlePrimitive>) {
  return (
    <StepperTitlePrimitive
      data-slot='stepper-title'
      className={cn(
        'text-sm leading-none font-medium whitespace-nowrap text-muted-foreground data-[complete]:text-foreground data-[current]:text-foreground',
        className
      )}
      {...props}
    />
  )
}

function StepperDescription({
  className,
  ...props
}: React.ComponentProps<typeof StepperDescriptionPrimitive>) {
  return (
    <StepperDescriptionPrimitive
      data-slot='stepper-description'
      className={cn('text-xs text-muted-foreground', className)}
      {...props}
    />
  )
}

function StepperSeparator({
  className,
  ...props
}: React.ComponentProps<typeof StepperSeparatorPrimitive>) {
  return (
    <StepperSeparatorPrimitive
      data-slot='stepper-separator'
      className={cn(
        'ms-1 h-px min-w-4 flex-1 bg-border transition-colors group-last/stepper-item:hidden data-[complete]:bg-primary data-vertical:ms-4.5 data-vertical:h-5 data-vertical:w-px data-vertical:min-w-0',
        className
      )}
      {...props}
    />
  )
}

function StepperPanel({
  className,
  ...props
}: React.ComponentProps<typeof StepperPanelPrimitive>) {
  return (
    <StepperPanelPrimitive
      data-slot='stepper-panel'
      className={cn('outline-none', className)}
      {...props}
    />
  )
}

function StepperPrevious({
  className,
  ...props
}: React.ComponentProps<typeof StepperPreviousPrimitive>) {
  return (
    <StepperPreviousPrimitive
      data-slot='stepper-previous'
      className={cn(
        buttonVariants({ variant: 'outline' }),
        'data-disabled:opacity-50',
        className
      )}
      {...props}
    />
  )
}

function StepperNext({
  className,
  ...props
}: React.ComponentProps<typeof StepperNextPrimitive>) {
  return (
    <StepperNextPrimitive
      data-slot='stepper-next'
      className={cn(
        buttonVariants({ variant: 'default' }),
        'data-disabled:opacity-50',
        className
      )}
      {...props}
    />
  )
}

export {
  Stepper,
  StepperDescription,
  StepperIndicator,
  StepperItem,
  StepperList,
  StepperNext,
  StepperPanel,
  StepperPrevious,
  StepperSeparator,
  StepperTitle,
  StepperTrigger,
  createStepperController,
}
