import { useEffect, useRef, useState } from 'react'
import { Fragment } from 'react/jsx-runtime'
import { format } from 'date-fns'
import {
  ArrowLeft,
  MoreVertical,
  Edit,
  Paperclip,
  Phone,
  ImagePlus,
  Plus,
  Search as SearchIcon,
  Send,
  Video,
  MessagesSquare,
} from 'lucide-react'
import { cn, getDisplayNameInitials } from '@/lib/utils'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { EmptyState } from '@/components/empty-state'
import { Header } from '@/components/layout/header'
import { HeaderActions } from '@/components/layout/header-actions'
import { Main } from '@/components/layout/main'
import { NewChat } from './components/new-chat'
import { type ChatUser, type Convo } from './data/chat-types'
import { conversations as initialConversations } from './data/convo.json'

export function Chats() {
  const [search, setSearch] = useState('')
  const [chatList, setChatList] = useState<ChatUser[]>(initialConversations)
  const [selectedUserId, setSelectedUserId] = useState<ChatUser['id'] | null>(
    null
  )
  const [mobileOpen, setMobileOpen] = useState(false)
  const [draftMessage, setDraftMessage] = useState('')
  const [createConversationDialogOpened, setCreateConversationDialog] =
    useState(false)
  const backButtonRef = useRef<HTMLButtonElement>(null)
  const listButtonsRef = useRef(new Map<ChatUser['id'], HTMLButtonElement>())
  const openedIdRef = useRef<ChatUser['id'] | null>(null)

  const selectedUser =
    selectedUserId !== null
      ? (chatList.find((user) => user.id === selectedUserId) ?? null)
      : null
  const mobileSelectedUser = mobileOpen ? selectedUser : null

  // On mobile the conversation replaces the list, so focus follows it both ways.
  useEffect(() => {
    if (mobileSelectedUser) {
      const backButton = backButtonRef.current
      // Shown only on mobile; getClientRects is empty while it's display: none.
      if (backButton && backButton.getClientRects().length > 0) {
        backButton.focus()
      }
    } else if (openedIdRef.current !== null) {
      listButtonsRef.current.get(openedIdRef.current)?.focus()
    }
  }, [mobileSelectedUser])

  const filteredChatList = chatList.filter(({ fullName }) =>
    fullName.toLowerCase().includes(search.trim().toLowerCase())
  )

  const currentMessage = selectedUser?.messages.reduce(
    (acc: Record<string, Convo[]>, obj) => {
      const key = format(obj.timestamp, 'd MMM, yyyy')
      if (!acc[key]) {
        acc[key] = []
      }
      acc[key].push(obj)
      return acc
    },
    {}
  )

  const users = chatList.map(({ messages, ...user }) => user)

  const handleSendMessage = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const trimmed = draftMessage.trim()
    if (!trimmed || !selectedUser) return

    const nextConvo: Convo = {
      sender: 'You',
      message: trimmed,
      timestamp: new Date().toISOString(),
    }
    setChatList((prev) =>
      prev.map((user) =>
        user.id === selectedUser.id
          ? { ...user, messages: [nextConvo, ...user.messages] }
          : user
      )
    )
    setDraftMessage('')
  }

  return (
    <>
      <Header>
        <HeaderActions />
      </Header>

      <Main fixed className='relative'>
        <section className='flex h-full gap-6'>
          <div
            className={cn(
              'flex w-full flex-col gap-2 sm:w-56 lg:w-72 2xl:w-80',
              mobileSelectedUser && 'hidden sm:flex'
            )}
          >
            <div className='sticky top-0 z-10 -mx-4 bg-background px-4 pb-3 shadow-xs sm:static sm:z-auto sm:mx-0 sm:p-0 sm:shadow-none'>
              <div className='flex items-center justify-between py-2'>
                <div className='flex gap-2'>
                  <h1 className='text-2xl font-semibold tracking-tight'>
                    Inbox
                  </h1>
                  <MessagesSquare size={20} />
                </div>

                <Button
                  size='icon'
                  variant='ghost'
                  onClick={() => setCreateConversationDialog(true)}
                >
                  <Edit size={24} className='stroke-muted-foreground' />
                  <span className='sr-only'>New message</span>
                </Button>
              </div>

              <label
                className={cn(
                  'focus-within:ring-2 focus-within:ring-ring focus-within:outline-hidden',
                  'flex h-10 w-full items-center rounded-md border border-input bg-card ps-2'
                )}
              >
                <SearchIcon
                  size={15}
                  aria-hidden='true'
                  className='me-2 shrink-0 stroke-muted-foreground'
                />
                <span className='sr-only'>Search</span>
                <Input
                  type='text'
                  className='h-full w-full flex-1 border-0 bg-transparent px-0 text-sm shadow-none focus-visible:ring-0'
                  placeholder='Search chat...'
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </label>
            </div>

            <ScrollArea className='-mx-3 h-full overflow-scroll p-3'>
              {filteredChatList.length === 0 ? (
                <EmptyState
                  title='No chats found.'
                  description='Try a different name.'
                />
              ) : (
                filteredChatList.map((chatUsr) => {
                  const { id, profile, username, messages, fullName } = chatUsr
                  const lastConvo = messages[0]
                  const lastMsg = !lastConvo
                    ? 'No messages yet'
                    : lastConvo.sender === 'You'
                      ? `You: ${lastConvo.message}`
                      : lastConvo.message
                  return (
                    <Fragment key={id}>
                      <button
                        ref={(el) => {
                          if (!el) return
                          listButtonsRef.current.set(id, el)
                          return () => {
                            listButtonsRef.current.delete(id)
                          }
                        }}
                        type='button'
                        className={cn(
                          'group hover:bg-accent hover:text-accent-foreground',
                          'flex w-full rounded-md px-2 py-2 text-start text-sm',
                          selectedUser?.id === id && 'sm:bg-muted'
                        )}
                        onClick={() => {
                          openedIdRef.current = id
                          setSelectedUserId(id)
                          setMobileOpen(true)
                        }}
                      >
                        <div className='flex gap-2'>
                          <Avatar>
                            <AvatarImage src={profile} alt={username} />
                            <AvatarFallback>
                              {getDisplayNameInitials(fullName)}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <span className='col-start-2 row-span-2 font-medium'>
                              {fullName}
                            </span>
                            <span className='col-start-2 row-span-2 row-start-2 line-clamp-2 text-ellipsis text-muted-foreground group-hover:text-accent-foreground/90'>
                              {lastMsg}
                            </span>
                          </div>
                        </div>
                      </button>
                      <Separator className='my-1' />
                    </Fragment>
                  )
                })
              )}
            </ScrollArea>
          </div>

          {selectedUser ? (
            <div
              className={cn(
                'absolute inset-0 start-full z-50 hidden w-full flex-1 flex-col border bg-card sm:static sm:z-auto sm:flex sm:rounded-xl',
                mobileSelectedUser && 'inset-s-0 flex'
              )}
            >
              <div className='mb-1 flex flex-none justify-between border-b bg-card p-4 sm:rounded-t-xl'>
                <div className='flex gap-3'>
                  <Button
                    ref={backButtonRef}
                    size='icon'
                    variant='ghost'
                    className='-ms-2 h-full sm:hidden'
                    onClick={() => setMobileOpen(false)}
                  >
                    <ArrowLeft className='rtl:rotate-180' />
                    <span className='sr-only'>Back to conversations</span>
                  </Button>
                  <div className='flex items-center gap-2 lg:gap-4'>
                    <Avatar className='size-9 lg:size-11'>
                      <AvatarImage
                        src={selectedUser.profile}
                        alt={selectedUser.username}
                      />
                      <AvatarFallback>
                        {getDisplayNameInitials(selectedUser.fullName)}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <span className='col-start-2 row-span-2 text-sm font-medium lg:text-base'>
                        {selectedUser.fullName}
                      </span>
                      <span className='col-start-2 row-span-2 row-start-2 line-clamp-1 block max-w-32 text-xs text-nowrap text-ellipsis text-muted-foreground lg:max-w-none lg:text-sm'>
                        {selectedUser.title}
                      </span>
                    </div>
                  </div>
                </div>

                <div className='-me-1 flex items-center gap-1 lg:gap-2'>
                  <Button
                    size='icon'
                    variant='ghost'
                    className='hidden size-8 rounded-full sm:inline-flex lg:size-10'
                  >
                    <Video size={22} className='stroke-muted-foreground' />
                    <span className='sr-only'>Start video call</span>
                  </Button>
                  <Button
                    size='icon'
                    variant='ghost'
                    className='hidden size-8 rounded-full sm:inline-flex lg:size-10'
                  >
                    <Phone size={22} className='stroke-muted-foreground' />
                    <span className='sr-only'>Start voice call</span>
                  </Button>
                  <Button
                    size='icon'
                    variant='ghost'
                    className='h-10 rounded-md sm:h-8 sm:w-4 lg:h-10 lg:w-6'
                  >
                    <MoreVertical className='stroke-muted-foreground sm:size-5' />
                    <span className='sr-only'>More options</span>
                  </Button>
                </div>
              </div>

              <div className='flex flex-1 flex-col gap-2 rounded-md px-4 pt-0 pb-4'>
                <div className='flex size-full flex-1'>
                  <div className='chat-text-container relative -me-4 flex flex-1 flex-col overflow-y-hidden'>
                    <div
                      role='region'
                      aria-label='Conversation history'
                      tabIndex={0}
                      className='chat-flex flex h-40 w-full grow flex-col-reverse justify-start gap-4 overflow-y-auto py-2 pe-4 pb-4 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden focus-visible:ring-inset'
                    >
                      {currentMessage &&
                        Object.keys(currentMessage).map((key) => (
                          <Fragment key={key}>
                            {currentMessage[key].map((msg) => (
                              <div
                                key={`${msg.sender}-${msg.timestamp}-${msg.message}`}
                                className={cn(
                                  'chat-box max-w-72 rounded-2xl px-3 py-2 wrap-break-word',
                                  msg.sender === 'You'
                                    ? 'self-end rounded-ee-none bg-primary text-primary-foreground'
                                    : 'self-start rounded-es-none bg-muted'
                                )}
                              >
                                {msg.message}{' '}
                                <span
                                  className={cn(
                                    'mt-1 block text-xs text-muted-foreground',
                                    msg.sender === 'You' &&
                                      'text-end text-primary-foreground/85'
                                  )}
                                >
                                  {format(msg.timestamp, 'h:mm a')}
                                </span>
                              </div>
                            ))}
                            <div className='text-center text-xs'>{key}</div>
                          </Fragment>
                        ))}
                    </div>
                  </div>
                </div>
                <form
                  className='flex w-full flex-none gap-2'
                  onSubmit={handleSendMessage}
                >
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
                        <ImagePlus
                          size={20}
                          className='stroke-muted-foreground'
                        />
                        <span className='sr-only'>Attach image</span>
                      </Button>
                      <Button
                        size='icon'
                        type='button'
                        variant='ghost'
                        className='hidden h-8 rounded-md lg:inline-flex'
                      >
                        <Paperclip
                          size={20}
                          className='stroke-muted-foreground'
                        />
                        <span className='sr-only'>Attach file</span>
                      </Button>
                    </div>
                    <label className='flex-1'>
                      <span className='sr-only'>Chat Text Box</span>
                      <Input
                        type='text'
                        placeholder='Type your messages...'
                        value={draftMessage}
                        onChange={(e) => setDraftMessage(e.target.value)}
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
              </div>
            </div>
          ) : (
            <div
              className={cn(
                'absolute inset-0 start-full z-50 hidden w-full flex-1 flex-col justify-center rounded-xl border bg-card sm:static sm:z-auto sm:flex'
              )}
            >
              <div className='flex flex-col items-center space-y-6'>
                <div className='flex size-16 items-center justify-center rounded-full border-2 border-border'>
                  <MessagesSquare className='size-8' />
                </div>
                <div className='space-y-2 text-center'>
                  <h2 className='text-xl font-semibold'>Your messages</h2>
                  <p className='text-sm text-muted-foreground'>
                    Send a message to start a chat.
                  </p>
                </div>
                <Button onClick={() => setCreateConversationDialog(true)}>
                  Send message
                </Button>
              </div>
            </div>
          )}
        </section>
        <NewChat
          users={users}
          onOpenChange={setCreateConversationDialog}
          open={createConversationDialogOpened}
        />
      </Main>
    </>
  )
}
