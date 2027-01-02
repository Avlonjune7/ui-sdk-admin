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
  const layout = cards ? 'grid grid-cols-1 gap-cards' : 'max-w-2xl'
  return (
    <section className='min-w-0 flex-1'>
      <h2 className='text-section-title'>{title}</h2>
      <p className='mt-0.5 text-caption text-muted-foreground'>{desc}</p>
      <Separator className='my-4' />
      <div className={layout}>{children}</div>
    </section>
  )
}
