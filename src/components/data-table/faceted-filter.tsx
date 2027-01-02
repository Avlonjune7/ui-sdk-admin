import * as React from 'react'
import {
  SelectClear,
  SelectInput,
  SelectList,
  SelectEmpty,
} from '@ui-sdk/react/select'
import { type Column, type RowData } from '@tanstack/react-table'
import { CirclePlus, X } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectTrigger,
  SelectContent,
  SelectItem,
} from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { type DataTableFeatures } from './features'

export type FilterOption = {
  label: string
  value: string
  icon?: React.ComponentType<{ className?: string }>
}

type DataTableFacetedFilterProps<TData extends RowData, TValue> = {
  column: Column<DataTableFeatures, TData, TValue>
  title: string
  options: readonly FilterOption[]
}

export function DataTableFacetedFilter<TData extends RowData, TValue>({
  column,
  title,
  options,
}: DataTableFacetedFilterProps<TData, TValue>) {
  const facets = column.getFacetedUniqueValues()
  const selectedValues = (column.getFilterValue() as string[] | undefined) ?? []

  return (
    <Select
      multiple
      modal={false}
      value={selectedValues}
      onValueChange={(values) =>
        column.setFilterValue(values.length ? values : undefined)
      }
    >
      <div className='flex items-center gap-0.5'>
        <SelectTrigger
          variant='filter'
          aria-label={title}
          className='gap-1.5 max-lg:px-2'
        >
          <CirclePlus className='size-4' />
          {title}
          {selectedValues.length > 0 && (
            <>
              <Separator
                orientation='vertical'
                className='h-4 max-lg:hidden lg:mx-2'
              />
              <Badge variant='count' className='px-1.5 lg:hidden'>
                {selectedValues.length}
              </Badge>
              <div className='hidden gap-1 lg:flex'>
                {selectedValues.length > 2 ? (
                  <Badge variant='secondary' className='px-1.5 font-normal'>
                    {selectedValues.length} selected
                  </Badge>
                ) : (
                  options
                    .filter((option) => selectedValues.includes(option.value))
                    .map((option) => (
                      <Badge
                        variant='secondary'
                        key={option.value}
                        className='px-1.5 font-normal'
                      >
                        {option.label}
                      </Badge>
                    ))
                )}
              </div>
            </>
          )}
        </SelectTrigger>
        <SelectClear
          aria-label={`Clear ${title} filters`}
          render={<Button variant='ghost' size='icon-xs' />}
        >
          <X aria-hidden='true' />
        </SelectClear>
      </div>
      <SelectContent className='w-50' align='start'>
        <SelectInput
          aria-label={`Search ${title}`}
          placeholder={title}
          className='mb-1 h-8 w-full rounded-lg border border-control bg-card px-2 focus-visible:outline-solid'
        />
        <SelectEmpty className='text-caption text-muted-foreground not-empty:p-2'>
          No results found.
        </SelectEmpty>
        <SelectList>
          {options.map((option) => (
            <SelectItem
              key={option.value}
              value={option.value}
              label={option.label}
            >
              {option.icon && (
                <option.icon className='size-4 text-muted-foreground' />
              )}
              {option.label}
              {Boolean(facets.get(option.value)) && (
                <span className='text-xs text-muted-foreground tabular-nums'>
                  {facets.get(option.value)}
                </span>
              )}
            </SelectItem>
          ))}
        </SelectList>
      </SelectContent>
    </Select>
  )
}
