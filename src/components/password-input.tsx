import * as React from 'react'
import {
  PasswordInputControl,
  PasswordInput as PasswordInputPrimitive,
  PasswordInputToggle,
  type PasswordInputOptions,
} from '@ui-sdk/react/password-input'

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
      className={className}
    >
      <PasswordInputControl ref={ref} {...controlProps} />
      <PasswordInputToggle aria-label='Show password' />
    </PasswordInputPrimitive>
  )
}
