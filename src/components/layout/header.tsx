import { useEffect, useImperativeHandle, useRef, useState } from 'react'
import { cn } from '@/lib/utils'
import { useOptionalLayout } from '@/context/layout-provider'
import { Separator } from '@/components/ui/separator'
import { SidebarTrigger, useSidebar } from '@/components/ui/sidebar'

type HeaderProps = React.HTMLAttributes<HTMLElement> & {
  fixed?: boolean
  ref?: React.Ref<HTMLElement>
}

export function Header({
  className,
  fixed,
  children,
  ref,
  ...props
}: HeaderProps) {
  const { isMobile, open } = useSidebar()
  const layout = useOptionalLayout()
  const collapsible = layout?.collapsible ?? 'icon'
  const showHeaderTrigger = isMobile || (!open && collapsible === 'offcanvas')
  const headerRef = useRef<HTMLElement>(null)
  useImperativeHandle(ref, () => headerRef.current!, [])
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    if (!fixed) return

    const ancestors: HTMLElement[] = []
    for (let el = headerRef.current?.parentElement; el; el = el.parentElement) {
      ancestors.push(el)
    }
    const syncScrolled = () =>
      setScrolled(ancestors.some((el) => el.scrollTop > 10))

    syncScrolled()
    document.addEventListener('scroll', syncScrolled)
    for (const el of ancestors) el.addEventListener('scroll', syncScrolled)
    return () => {
      document.removeEventListener('scroll', syncScrolled)
      for (const el of ancestors) el.removeEventListener('scroll', syncScrolled)
    }
  }, [fixed])

  const isElevated = Boolean(fixed && scrolled)

  return (
    <header
      ref={headerRef}
      className={cn(
        'z-50 h-16 peer-data-[variant=sidebar]:border-b',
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
        {showHeaderTrigger && (
          <>
            <SidebarTrigger className='size-8 text-muted-foreground hover:text-foreground max-md:scale-110' />
            {children ? (
              <Separator orientation='vertical' className='h-5' />
            ) : null}
          </>
        )}
        {children}
      </div>
    </header>
  )
}
