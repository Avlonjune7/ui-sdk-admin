import { useLayoutEffect, useState } from 'react'
import { cn } from '@/lib/utils'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip'

type LongTextProps = {
  children: React.ReactNode
  className?: string
  contentClassName?: string
}

export function LongText({
  children,
  className = '',
  contentClassName = '',
}: LongTextProps) {
  const [node, setNode] = useState<HTMLDivElement | null>(null)
  const [isOverflown, setIsOverflown] = useState(false)

  useLayoutEffect(() => {
    if (!node) return

    const update = () => {
      if (node.getClientRects().length === 0) return
      const next = checkOverflow(node)
      setIsOverflown((prev) => (prev === next ? prev : next))
    }

    update()

    if (typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(update)
    observer.observe(node)
    return () => observer.disconnect()
  }, [node, children])

  if (!isOverflown)
    return (
      <div ref={setNode} className={cn('truncate', className)}>
        {children}
      </div>
    )

  return (
    <>
      <div className='hidden sm:block'>
        <Tooltip>
          <TooltipTrigger
            render={
              <div
                ref={setNode}
                tabIndex={0}
                className={cn(
                  'truncate rounded-xs outline-none focus-visible:ring-2 focus-visible:ring-ring',
                  className
                )}
              />
            }
          >
            {children}
          </TooltipTrigger>
          <TooltipContent>
            <p className={contentClassName}>{children}</p>
          </TooltipContent>
        </Tooltip>
      </div>
      <div className='sm:hidden'>
        <Popover>
          <PopoverTrigger
            render={
              <div
                tabIndex={0}
                className={cn(
                  'truncate rounded-xs outline-none focus-visible:ring-2 focus-visible:ring-ring',
                  className
                )}
              />
            }
          >
            {children}
          </PopoverTrigger>
          <PopoverContent className={cn('w-fit', contentClassName)}>
            <p>{children}</p>
          </PopoverContent>
        </Popover>
      </div>
    </>
  )
}

const checkOverflow = (textContainer: HTMLDivElement | null) => {
  if (textContainer) {
    return (
      textContainer.offsetHeight < textContainer.scrollHeight ||
      textContainer.offsetWidth < textContainer.scrollWidth
    )
  }
  return false
}
