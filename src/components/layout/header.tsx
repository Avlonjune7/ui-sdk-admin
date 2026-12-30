import { useEffect, useState } from 'react'
import { cn } from '@/lib/utils'
import { Separator } from '@/components/ui/separator'
import { SidebarTrigger } from '@/components/ui/sidebar'

type HeaderProps = React.HTMLAttributes<HTMLElement> & {
  fixed?: boolean
  ref?: React.Ref<HTMLElement>
}

export function Header({ className, fixed, children, ...props }: HeaderProps) {
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    if (!fixed) return

    const syncScrolled = (event?: Event) => {
      const target = event?.target
      const targetTop = target instanceof HTMLElement ? target.scrollTop : 0
      const docTop =
        document.body.scrollTop || document.documentElement.scrollTop
      const next = Math.max(targetTop, docTop) > 10
      setScrolled((prev) => (prev === next ? prev : next))
    }

    syncScrolled()
    document.addEventListener('scroll', syncScrolled, {
      capture: true,
      passive: true,
    })
    return () =>
      document.removeEventListener('scroll', syncScrolled, { capture: true })
  }, [fixed])

  const isElevated = Boolean(fixed && scrolled)

  return (
    <header
      className={cn(
        'z-50 h-16',
        fixed && 'header-fixed peer/header sticky top-0 w-[inherit]',
        isElevated ? 'shadow-xs' : 'shadow-none',
        className
      )}
      {...props}
    >
      <div
        className={cn(
          'relative flex h-full items-center gap-3 p-4 max-[23rem]:gap-1.5 max-[23rem]:px-3 sm:gap-4',
          isElevated &&
            'after:absolute after:inset-0 after:-z-10 after:bg-background/20 after:backdrop-blur-lg'
        )}
      >
        <SidebarTrigger variant='outline' className='max-md:scale-125' />
        <Separator orientation='vertical' className='h-6' />
        {children}
      </div>
    </header>
  )
}
