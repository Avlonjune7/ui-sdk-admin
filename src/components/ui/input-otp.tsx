import type { ComponentProps } from 'react'
import { OTPInput } from '@ui-sdk/react/otp-input'
import { cn } from '@/lib/utils'

export {
  OTPInputGroup as InputOTPGroup,
  OTPInputSlot as InputOTPSlot,
  OTPInputSeparator as InputOTPSeparator,
} from '@ui-sdk/react/otp-input'

export function InputOTP({
  className,
  containerClassName,
  ...props
}: ComponentProps<typeof OTPInput> & { containerClassName?: string }) {
  return <OTPInput className={cn(containerClassName, className)} {...props} />
}
