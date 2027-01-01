import { type ComponentProps } from 'react'
import { Button as ButtonPrimitive } from '@ui-sdk/react/button'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const buttonVariants = cva('shrink-0', {
  variants: {
    variant: {
      default: '',
      destructive:
        'border-transparent bg-destructive-solid text-destructive-solid-foreground hover:not-data-disabled:bg-destructive-solid-hover focus-visible:outline-offset-2',
      outline: '',
      secondary: 'border-transparent bg-secondary hover:bg-secondary/80',
      ghost: 'border-transparent bg-transparent',
      link: 'border-transparent bg-transparent text-link-strong underline-offset-4 hover:bg-transparent hover:underline',
    },
    size: {
      default: '',
      xs: 'h-6 gap-1 px-2 text-xs [&>svg]:size-3',
      sm: 'px-2.5',
      lg: 'h-10 px-6',
      icon: 'size-8 p-0',
      'icon-xs': 'size-6 p-0 [&>svg]:size-3',
      'icon-sm': 'size-8 p-0',
      'icon-lg': 'size-10 p-0',
    },
  },
})

export function Button({
  className,
  variant = 'default',
  size,
  ...props
}: ComponentProps<typeof ButtonPrimitive> &
  VariantProps<typeof buttonVariants>) {
  return (
    <ButtonPrimitive
      data-variant={variant === 'default' ? 'solid' : variant}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  )
}
