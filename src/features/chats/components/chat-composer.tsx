import { useState } from 'react'
import { ImagePlus, Paperclip, Plus, Send } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input, InputGroup } from '@/components/ui/input'

type ChatComposerProps = {
  conversationId: string
  onSend: (message: string) => void
}

export function ChatComposer({ conversationId, onSend }: ChatComposerProps) {
  const [drafts, setDrafts] = useState<Record<string, string>>({})
  const draft = drafts[conversationId] ?? ''
  const setDraft = (value: string) =>
    setDrafts((prev) => ({ ...prev, [conversationId]: value }))

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const message = draft.trim()
    if (!message) return
    onSend(message)
    setDraft('')
  }

  return (
    <form className='flex w-full flex-none gap-2' onSubmit={handleSubmit}>
      <InputGroup className='h-10 flex-1 px-1'>
        <div className='flex items-center gap-1'>
          <Button size='icon' type='button' variant='ghost'>
            <Plus size={20} className='stroke-muted-foreground' />
            <span className='sr-only'>Add attachment</span>
          </Button>
          <Button
            size='icon'
            type='button'
            variant='ghost'
            className='hidden lg:inline-flex'
          >
            <ImagePlus size={20} className='stroke-muted-foreground' />
            <span className='sr-only'>Attach image</span>
          </Button>
          <Button
            size='icon'
            type='button'
            variant='ghost'
            className='hidden lg:inline-flex'
          >
            <Paperclip size={20} className='stroke-muted-foreground' />
            <span className='sr-only'>Attach file</span>
          </Button>
        </div>
        <Input
          aria-label='Chat Text Box'
          placeholder='Type your messages...'
          value={draft}
          onValueChange={setDraft}
        />
        <Button
          type='submit'
          variant='ghost'
          size='icon'
          className='hidden sm:inline-flex'
        >
          <Send size={20} className='rtl:-scale-x-100' />
          <span className='sr-only'>Send message</span>
        </Button>
      </InputGroup>
      <Button type='submit' className='h-10 sm:hidden'>
        <Send size={18} className='rtl:-scale-x-100' /> Send
      </Button>
    </form>
  )
}
