import { Separator } from '@/components/ui/separator'

type ContentSectionProps = {
  title: string
  desc: string
  cards?: boolean
  children: React.ReactNode
}

export function ContentSection({
  title,
  desc,
  cards,
  children,
}: ContentSectionProps) {
  const layout = cards
    ? 'grid grid-cols-1 gap-cards lg:max-w-3xl'
    : 'lg:max-w-xl'
  return (
    <section className='min-w-0 flex-1 p-1'>
      <h2 className='text-lg font-medium'>{title}</h2>
      <p className='text-sm text-muted-foreground'>{desc}</p>
      <Separator className='my-4' />
      <div className={layout}>{children}</div>
    </section>
  )
}
