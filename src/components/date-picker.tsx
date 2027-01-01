import { useState } from 'react'
import { format, parseISO } from 'date-fns'
import { Calendar as CalendarIcon } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'

type DatePickerProps = Omit<React.ComponentProps<typeof Button>, 'onSelect'> & {
  selected: Date | undefined
  onSelect: (date: Date | undefined) => void
  placeholder?: string
  min?: string
  max?: string
}

export function DatePicker({
  selected,
  onSelect,
  placeholder = 'Pick a date',
  min = '1900-01-01',
  max,
  className,
  ...props
}: DatePickerProps) {
  const [open, setOpen] = useState(false)
  const isoSelected = selected ? format(selected, 'yyyy-MM-dd') : null
  const defaultMonth = selected ? format(selected, 'yyyy-MM') : undefined

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <Button
            variant='outline'
            {...props}
            data-empty={!selected}
            className={cn(
              'w-60 justify-start border-control text-start font-normal data-[empty=true]:text-muted-foreground',
              className
            )}
          />
        }
      >
        {selected ? (
          format(selected, 'MMM d, yyyy')
        ) : (
          <span>{placeholder}</span>
        )}
        <CalendarIcon className='ms-auto h-4 w-4 opacity-50' />
      </PopoverTrigger>
      <PopoverContent className='w-auto p-0'>
        <Calendar
          mode='single'
          captionLayout='dropdown'
          monthFormat='short'
          value={isoSelected}
          defaultMonth={defaultMonth}
          min={min}
          max={max}
          onValueChange={(value) => {
            onSelect(typeof value === 'string' ? parseISO(value) : undefined)
            setOpen(false)
          }}
        />
      </PopoverContent>
    </Popover>
  )
}
