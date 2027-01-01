import { type ReactNode } from 'react'
import { Inbox } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'

type EmptyStateProps = {
  icon?: ReactNode
  title?: string
  description?: string
  onResetFilters?: () => void
  action?: ReactNode
  className?: string
}

export function EmptyState({
  icon,
  title = 'No results.',
  onResetFilters,
  description = onResetFilters && 'Try adjusting or clearing your filters.',
  action = onResetFilters && (
    <Button variant='secondary' size='sm' onClick={onResetFilters}>
      Reset filters
    </Button>
  ),
  className,
}: EmptyStateProps) {
  return (
    <div
      data-slot='empty-state'
      className={cn(
        'flex flex-col items-center justify-center gap-2 py-8 text-center',
        className
      )}
    >
      <div
        aria-hidden='true'
        className="flex size-9 items-center justify-center rounded-lg border bg-background text-muted-foreground [&_svg:not([class*='size-'])]:size-4"
      >
        {icon ?? <Inbox />}
      </div>
      <div className='space-y-1'>
        <p className='text-sm font-medium text-foreground'>{title}</p>
        {description ? (
          <p className='max-w-xs text-xs text-muted-foreground'>
            {description}
          </p>
        ) : null}
      </div>
      {action ? <div className='pt-1'>{action}</div> : null}
    </div>
  )
}
