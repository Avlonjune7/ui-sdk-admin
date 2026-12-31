import { useState } from 'react'
import { ImagePlus, Paperclip, Plus, Send } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

type ChatComposerProps = {
  onSend: (message: string) => void
}

export function ChatComposer({ onSend }: ChatComposerProps) {
  const [draft, setDraft] = useState('')

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const message = draft.trim()
    if (!message) return
    onSend(message)
    setDraft('')
  }

  return (
    <form className='flex w-full flex-none gap-2' onSubmit={handleSubmit}>
      <div className='flex flex-1 items-center gap-2 rounded-md border border-input bg-card px-2 py-1 focus-within:ring-2 focus-within:ring-ring focus-within:outline-hidden lg:gap-4'>
        <div className='flex items-center gap-1'>
          <Button
            size='icon'
            type='button'
            variant='ghost'
            className='h-8 rounded-md'
          >
            <Plus size={20} className='stroke-muted-foreground' />
            <span className='sr-only'>Add attachment</span>
          </Button>
          <Button
            size='icon'
            type='button'
            variant='ghost'
            className='hidden h-8 rounded-md lg:inline-flex'
          >
            <ImagePlus size={20} className='stroke-muted-foreground' />
            <span className='sr-only'>Attach image</span>
          </Button>
          <Button
            size='icon'
            type='button'
            variant='ghost'
            className='hidden h-8 rounded-md lg:inline-flex'
          >
            <Paperclip size={20} className='stroke-muted-foreground' />
            <span className='sr-only'>Attach file</span>
          </Button>
        </div>
        <label className='flex-1'>
          <span className='sr-only'>Chat Text Box</span>
          <Input
            type='text'
            placeholder='Type your messages...'
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            className='h-8 w-full border-0 bg-transparent px-0 shadow-none focus-visible:ring-0'
          />
        </label>
        <Button
          type='submit'
          variant='ghost'
          size='icon'
          className='hidden sm:inline-flex'
        >
          <Send size={20} className='rtl:-scale-x-100' />
          <span className='sr-only'>Send message</span>
        </Button>
      </div>
      <Button type='submit' className='h-full sm:hidden'>
        <Send size={18} className='rtl:-scale-x-100' /> Send
      </Button>
    </form>
  )
}
