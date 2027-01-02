import { Loader } from 'lucide-react'
import { cn } from '@/lib/utils'
import { FormControl, useHasFormFieldContext } from '@/components/ui/form'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

type SelectDropdownProps = {
  ref?: React.Ref<HTMLButtonElement>
  onValueChange: (value: string) => void
  value: string | undefined
  placeholder?: string
  isPending?: boolean
  items: { label: string; value: string }[] | undefined
  disabled?: boolean
  className?: string
  'aria-label'?: string
}

export function SelectDropdown({
  ref,
  value,
  onValueChange,
  isPending,
  items,
  placeholder,
  disabled,
  className = '',
  'aria-label': ariaLabel,
}: SelectDropdownProps) {
  const insideFormField = useHasFormFieldContext()
  const trigger = (
    <SelectTrigger
      ref={ref}
      disabled={disabled}
      aria-label={ariaLabel}
      className={cn(className)}
    >
      <SelectValue />
    </SelectTrigger>
  )

  return (
    <Select
      items={items}
      placeholder={placeholder ?? 'Select'}
      value={value || null}
      onValueChange={(value) => {
        if (value !== null) {
          onValueChange(value)
        }
      }}
    >
      {insideFormField ? <FormControl>{trigger}</FormControl> : trigger}
      <SelectContent>
        <SelectGroup>
          {isPending ? (
            <SelectItem disabled value='loading' className='h-14'>
              <div className='flex items-center justify-center gap-2'>
                <Loader className='h-5 w-5 animate-spin' />
                {'  '}
                Loading...
              </div>
            </SelectItem>
          ) : (
            items?.map(({ label, value }) => (
              <SelectItem key={value} value={value}>
                {label}
              </SelectItem>
            ))
          )}
        </SelectGroup>
      </SelectContent>
    </Select>
  )
}
