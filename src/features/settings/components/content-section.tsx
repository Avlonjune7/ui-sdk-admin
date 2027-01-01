import { Separator } from '@/components/ui/separator'

type ContentSectionProps = {
  title: string
  desc: string
  maxWidthClassName?: string
  children: React.JSX.Element
}

export function ContentSection({
  title,
  desc,
  maxWidthClassName = 'lg:max-w-xl',
  children,
}: ContentSectionProps) {
  return (
    <section className='min-w-0 flex-1 p-1'>
      <h2 className='text-lg font-medium'>{title}</h2>
      <p className='text-sm text-muted-foreground'>{desc}</p>
      <Separator className='my-4' />
      <div className={maxWidthClassName}>{children}</div>
    </section>
  )
}
