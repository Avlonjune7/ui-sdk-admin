import { useState } from 'react'
import { format, parseISO, startOfDay, startOfYear, subDays } from 'date-fns'
import { Calendar as CalendarIcon } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'

export type DateRange = {
  from?: Date
  to?: Date
}

type DateRangePreset = {
  label: string
  getRange: (anchor: Date) => { from: Date; to: Date }
}

const DEFAULT_PRESETS: DateRangePreset[] = [
  {
    label: 'Last 7 days',
    getRange: (anchor) => ({ from: subDays(anchor, 6), to: anchor }),
  },
  {
    label: 'Last 30 days',
    getRange: (anchor) => ({ from: subDays(anchor, 29), to: anchor }),
  },
  {
    label: 'Last 90 days',
    getRange: (anchor) => ({ from: subDays(anchor, 89), to: anchor }),
  },
  {
    label: 'Year to date',
    getRange: (anchor) => ({ from: startOfYear(anchor), to: anchor }),
  },
]

type DateRangePickerProps = Omit<
  React.ComponentProps<typeof Button>,
  'value' | 'onChange'
> & {
  value: DateRange | undefined
  onChange: (range: DateRange | undefined) => void
  placeholder?: string
  anchorDate?: Date
  months?: 1 | 2
  min?: string
  max?: string
}

export function DateRangePicker({
  value,
  onChange,
  placeholder = 'Select date range',
  anchorDate = new Date(),
  months = 2,
  min,
  max,
  className,
  ...props
}: DateRangePickerProps) {
  const [open, setOpen] = useState(false)
  const isoRange: [string, string] | null =
    value?.from && value?.to
      ? [format(value.from, 'yyyy-MM-dd'), format(value.to, 'yyyy-MM-dd')]
      : null
  const defaultMonth = value?.from
    ? format(value.from, 'yyyy-MM')
    : format(anchorDate, 'yyyy-MM')

  const formattedLabel =
    value?.from && value?.to
      ? `${format(value.from, 'MMM d, yyyy')} – ${format(value.to, 'MMM d, yyyy')}`
      : value?.from
        ? format(value.from, 'MMM d, yyyy')
        : null

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <Button
            variant='outline'
            aria-label='Filter by date range'
            {...props}
            data-empty={!formattedLabel}
            className={cn(
              'h-9 justify-start gap-2 text-start font-normal tabular-nums data-[empty=true]:text-muted-foreground',
              className
            )}
          />
        }
      >
        <CalendarIcon className='size-4 shrink-0 opacity-60' />
        {formattedLabel ? (
          <span className='truncate'>{formattedLabel}</span>
        ) : (
          <span>{placeholder}</span>
        )}
      </PopoverTrigger>
      <PopoverContent align='end' className='w-auto p-0'>
        <div className='flex flex-col sm:flex-row'>
          <div className='flex flex-row flex-wrap gap-1 border-b p-2 sm:w-36 sm:flex-col sm:border-e sm:border-b-0'>
            {DEFAULT_PRESETS.map((preset) => {
              const range = preset.getRange(startOfDay(anchorDate))
              const outsideBounds =
                (min !== undefined && format(range.from, 'yyyy-MM-dd') < min) ||
                (max !== undefined && format(range.to, 'yyyy-MM-dd') > max)
              return (
                <Button
                  key={preset.label}
                  type='button'
                  variant='ghost'
                  size='sm'
                  className='justify-start text-xs'
                  disabled={outsideBounds}
                  onClick={() => {
                    onChange(range)
                    setOpen(false)
                  }}
                >
                  {preset.label}
                </Button>
              )
            })}
          </div>
          <Calendar
            mode='range'
            months={months}
            monthFormat='short'
            value={isoRange}
            defaultMonth={defaultMonth}
            min={min}
            max={max}
            onValueChange={(next) => {
              if (Array.isArray(next) && next.length === 2) {
                onChange({
                  from: parseISO(next[0]),
                  to: parseISO(next[1]),
                })
                setOpen(false)
              } else {
                onChange(undefined)
              }
            }}
          />
        </div>
      </PopoverContent>
    </Popover>
  )
}
