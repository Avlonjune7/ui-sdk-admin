import { type ChangeEvent, useState } from 'react'
import { getRouteApi } from '@tanstack/react-router'
import { SlidersHorizontal, ArrowUpAZ, ArrowDownAZ } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardDescription, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { EmptyState } from '@/components/empty-state'
import { Header } from '@/components/layout/header'
import { HeaderActions } from '@/components/layout/header-actions'
import { Main } from '@/components/layout/main'
import { PageHeader } from '@/components/layout/page-header'
import { apps } from './data/apps'

const route = getRouteApi('/_authenticated/apps/')

type AppType = 'all' | 'connected' | 'notConnected'

const appText = new Map<AppType, string>([
  ['all', 'All Apps'],
  ['connected', 'Connected'],
  ['notConnected', 'Not Connected'],
])

export function Apps() {
  const { filter = '', type = 'all', sort = 'asc' } = route.useSearch()
  const navigate = route.useNavigate()

  const [searchTerm, setSearchTerm] = useState(filter)
  const [prevFilter, setPrevFilter] = useState(filter)

  if (filter !== prevFilter) {
    setPrevFilter(filter)
    setSearchTerm(filter)
  }

  const filteredApps = [...apps]
    .sort((a, b) =>
      sort === 'asc'
        ? a.name.localeCompare(b.name)
        : b.name.localeCompare(a.name)
    )
    .filter((app) =>
      type === 'connected'
        ? app.connected
        : type === 'notConnected'
          ? !app.connected
          : true
    )
    .filter((app) =>
      app.name.toLowerCase().includes(searchTerm.trim().toLowerCase())
    )

  const handleSearch = (e: ChangeEvent<HTMLInputElement>) => {
    const nextValue = e.target.value
    setSearchTerm(nextValue)
    navigate({
      replace: true,
      search: (prev) => ({
        ...prev,
        filter: nextValue || undefined,
      }),
    })
  }

  const handleTypeChange = (value: AppType) => {
    navigate({
      search: (prev) => ({
        ...prev,
        type: value === 'all' ? undefined : value,
      }),
    })
  }

  const handleSortChange = (nextSort: 'asc' | 'desc') => {
    navigate({
      search: (prev) => ({
        ...prev,
        sort: nextSort === 'asc' ? undefined : nextSort,
      }),
    })
  }

  const handleResetFilters = () => {
    setSearchTerm('')
    navigate({
      search: (prev) => ({
        ...prev,
        filter: undefined,
        type: undefined,
      }),
    })
  }

  return (
    <>
      <Header>
        <HeaderActions />
      </Header>

      <Main
        fixed
        className='[@media(max-height:30rem)]:block [@media(max-height:30rem)]:overflow-y-auto'
      >
        <PageHeader
          title='App Integrations'
          description="Here's a list of your apps for the integration!"
        />
        <div className='my-4 grid grid-cols-[1fr_auto] items-center gap-2 @xl/content:flex'>
          <Input
            aria-label='Filter apps'
            placeholder='Filter apps...'
            className='col-span-full w-full @xl/content:w-48 @5xl/content:w-62.5'
            value={searchTerm}
            onChange={handleSearch}
          />
          <Select
            value={type}
            onValueChange={(v) => {
              if (v) handleTypeChange(v as AppType)
            }}
          >
            <SelectTrigger
              variant='filter'
              className='@xl/content:w-36'
              aria-label='Filter by app type'
            >
              <SelectValue>{() => appText.get(type)}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectItem value='all'>All Apps</SelectItem>
                <SelectItem value='connected'>Connected</SelectItem>
                <SelectItem value='notConnected'>Not Connected</SelectItem>
              </SelectGroup>
            </SelectContent>
          </Select>

          <Select
            value={sort}
            onValueChange={(v) => {
              if (v) handleSortChange(v as 'asc' | 'desc')
            }}
          >
            <SelectTrigger
              variant='filter'
              className='ms-auto w-16'
              aria-label='Sort apps'
            >
              <SelectValue>{() => <SlidersHorizontal size={18} />}</SelectValue>
            </SelectTrigger>
            <SelectContent align='end'>
              <SelectGroup>
                <SelectItem value='asc'>
                  <div className='flex items-center gap-4'>
                    <ArrowUpAZ size={16} />
                    <span>Ascending</span>
                  </div>
                </SelectItem>
                <SelectItem value='desc'>
                  <div className='flex items-center gap-4'>
                    <ArrowDownAZ size={16} />
                    <span>Descending</span>
                  </div>
                </SelectItem>
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>
        <Separator />
        {filteredApps.length === 0 ? (
          <EmptyState
            title='No apps found.'
            description='No integrations match the current search or connection filter.'
            className='my-auto py-16'
            action={
              <Button
                variant='secondary'
                size='sm'
                onClick={handleResetFilters}
              >
                Reset filters
              </Button>
            }
          />
        ) : (
          <ul className='no-scrollbar grid gap-cards overflow-auto pt-4 pb-16 @2xl/content:grid-cols-2 @5xl/content:grid-cols-3 [@media(height>30rem)]:faded-bottom'>
            {filteredApps.map((app) => (
              <li key={app.name}>
                <Card className='h-full p-4 hover:border-control'>
                  <div className='flex items-center justify-between'>
                    <div className='flex size-10 items-center justify-center rounded-lg bg-muted p-2'>
                      {app.logo}
                    </div>
                    <Button
                      variant='secondary'
                      size='sm'
                      aria-label={
                        app.connected
                          ? `Connected: ${app.name}`
                          : `Connect ${app.name}`
                      }
                      className={
                        app.connected
                          ? 'border-transparent bg-success-soft text-success-strong hover:border-success hover:bg-success-soft hover:text-success-strong'
                          : undefined
                      }
                    >
                      {app.connected ? 'Connected' : 'Connect'}
                    </Button>
                  </div>
                  <div>
                    <CardTitle className='mb-1'>
                      <h2>{app.name}</h2>
                    </CardTitle>
                    <CardDescription className='line-clamp-2'>
                      {app.desc}
                    </CardDescription>
                  </div>
                </Card>
              </li>
            ))}
          </ul>
        )}
      </Main>
    </>
  )
}
