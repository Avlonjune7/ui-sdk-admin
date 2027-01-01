import { type ReactNode } from 'react'

type PageHeaderProps = {
  title: ReactNode
  description?: ReactNode
  children?: ReactNode
}

export function PageHeader({ title, description, children }: PageHeaderProps) {
  return (
    <div className='flex flex-col items-start justify-between gap-4 @min-[1100px]/content:flex-row @min-[1100px]/content:items-center'>
      <div className='min-w-0'>
        <h1 className='text-page-title'>{title}</h1>
        {description && (
          <p className='mt-1 text-muted-foreground'>{description}</p>
        )}
      </div>
      {children && (
        <div
          data-slot='page-actions'
          className='flex max-w-full shrink-0 flex-wrap items-center gap-2 @max-[560px]/content:w-full'
        >
          {children}
        </div>
      )}
    </div>
  )
}
