import * as React from 'react'
import {
  PasswordInputControl,
  PasswordInput as PasswordInputPrimitive,
  PasswordInputToggle,
  type PasswordInputOptions,
} from '@ui-sdk/react/password-input'
import { Eye, EyeOff } from 'lucide-react'
import { cn } from '@/lib/utils'

type PasswordInputProps = Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  'type' | 'value' | 'defaultValue' | 'children'
> &
  Pick<
    PasswordInputOptions,
    | 'value'
    | 'defaultValue'
    | 'onValueChange'
    | 'visible'
    | 'defaultVisible'
    | 'onVisibleChange'
    | 'controller'
  > & {
    ref?: React.Ref<HTMLInputElement>
  }

export function PasswordInput({
  className,
  value,
  defaultValue,
  onValueChange,
  visible,
  defaultVisible,
  onVisibleChange,
  autoComplete,
  name,
  form,
  required,
  disabled,
  readOnly,
  controller,
  ref,
  ...controlProps
}: PasswordInputProps) {
  return (
    <PasswordInputPrimitive
      value={value}
      defaultValue={defaultValue}
      onValueChange={onValueChange}
      visible={visible}
      defaultVisible={defaultVisible}
      onVisibleChange={onVisibleChange}
      autoComplete={autoComplete}
      name={name}
      form={form}
      required={required}
      disabled={disabled}
      readOnly={readOnly}
      controller={controller}
      className={cn('relative rounded-md', className)}
    >
      <PasswordInputControl
        ref={ref}
        className='flex h-9 w-full min-w-0 rounded-md border border-input bg-card px-3 py-1 pe-8 text-base transition-[color,box-shadow] outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive md:text-sm data-disabled:cursor-not-allowed data-disabled:opacity-50'
        {...controlProps}
      />
      <PasswordInputToggle
        aria-label='Show password'
        className='absolute inset-e-1 top-1/2 inline-flex size-6 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground transition-colors outline-none hover:bg-accent hover:text-accent-foreground focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 data-disabled:pointer-events-none data-disabled:opacity-50'
      >
        {(state) =>
          state.visible ? (
            <EyeOff size={18} aria-hidden='true' />
          ) : (
            <Eye size={18} aria-hidden='true' />
          )
        }
      </PasswordInputToggle>
    </PasswordInputPrimitive>
  )
}
