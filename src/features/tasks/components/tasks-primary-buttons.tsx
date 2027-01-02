import { Download, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useTasks } from './tasks-provider'

export function TasksPrimaryButtons() {
  const { setOpen } = useTasks()
  return (
    <>
      <Button variant='secondary' onClick={() => setOpen('import')}>
        Import <Download aria-hidden='true' />
      </Button>
      <Button
        id='create-task'
        className='scroll-my-20'
        onClick={() => setOpen('create')}
      >
        Create <Plus aria-hidden='true' />
      </Button>
    </>
  )
}
