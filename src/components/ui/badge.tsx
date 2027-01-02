import type * as React from 'react'
import {
  mergeProps,
  renderElement,
  type RenderProp,
} from '@ui-sdk/react/primitive'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const badgeVariants = cva(
  'inline-flex w-fit shrink-0 items-center justify-center gap-1 overflow-hidden rounded-(--radius-badge) border px-1.75 py-0.5 text-micro font-(number:--weight-control) whitespace-nowrap transition-colors aria-invalid:border-destructive [&>svg]:pointer-events-none [&>svg]:size-3',
  {
    variants: {
      variant: {
        default:
          'border-transparent bg-primary text-primary-foreground [a&]:hover:bg-primary/90',
        count:
          'rounded-full border-transparent bg-primary text-primary-foreground tabular-nums',
        secondary:
          'border-transparent bg-secondary text-secondary-foreground [a&]:hover:bg-secondary/90',
        info: 'border-transparent bg-info-soft text-info-strong',
        success: 'border-transparent bg-success-soft text-success-strong',
        warning: 'border-transparent bg-warning-soft text-warning-strong',
        neutral: 'border-transparent bg-neutral-soft text-neutral-strong',
        inactive: 'border-transparent bg-neutral-soft text-neutral-strong',
        'destructive-soft':
          'border-transparent bg-destructive-soft text-destructive-strong',
        destructive:
          'border-transparent bg-destructive text-destructive-foreground [a&]:hover:bg-destructive-strong',
        outline:
          'text-foreground [a&]:hover:bg-accent [a&]:hover:text-accent-foreground',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
)

function Badge({
  className,
  variant = 'default',
  render,
  ...props
}: React.ComponentProps<'span'> & { render?: RenderProp } & VariantProps<
    typeof badgeVariants
  >) {
  return renderElement(
    'span',
    mergeProps(
      { 'data-slot': 'badge', 'data-variant': variant },
      { className: cn(badgeVariants({ variant }), className) },
      props
    ),
    render
  )
}

export { Badge, badgeVariants }
