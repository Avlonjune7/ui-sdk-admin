import { MailPlus, UserPlus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useUsers } from './users-provider'

export function UsersPrimaryButtons() {
  const { setOpen } = useUsers()
  return (
    <>
      <Button variant='secondary' onClick={() => setOpen('invite')}>
        Invite User <MailPlus aria-hidden='true' />
      </Button>
      <Button onClick={() => setOpen('add')}>
        Add User <UserPlus aria-hidden='true' />
      </Button>
    </>
  )
}
