import { type ReactNode } from 'react'
import { useNavigate, useRouter } from '@tanstack/react-router'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'

type ErrorPageProps = {
  code: number
  title: string
  children: ReactNode
  action?: ReactNode
  minimal?: boolean
  className?: string
}

export function ErrorPage({
  code,
  title,
  children,
  action,
  minimal = false,
  className,
}: ErrorPageProps) {
  return (
    <div
      className={cn(
        'flex min-h-svh w-full flex-col items-center justify-center gap-2 p-4 text-center in-[main]:min-h-auto',
        className
      )}
    >
      {!minimal && (
        <h1 className='text-[clamp(4rem,20svh,7rem)] leading-tight font-medium'>
          {code}
        </h1>
      )}
      <span className='font-medium'>{title}</span>
      <p className='max-w-xs text-balance text-muted-foreground'>{children}</p>
      {!minimal && (
        <div className='mt-6 flex flex-wrap justify-center gap-2'>
          {action ?? <ErrorActions />}
        </div>
      )}
    </div>
  )
}

function ErrorActions() {
  const navigate = useNavigate()
  const { history } = useRouter()
  return (
    <>
      <Button variant='secondary' onClick={() => history.go(-1)}>
        Go Back
      </Button>
      <Button onClick={() => navigate({ to: '/' })}>Back to Home</Button>
    </>
  )
}
