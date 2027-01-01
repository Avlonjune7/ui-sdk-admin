import { Outlet } from '@tanstack/react-router'
import { Separator } from '@/components/ui/separator'
import { Header } from '@/components/layout/header'
import { HeaderActions } from '@/components/layout/header-actions'
import { Main } from '@/components/layout/main'
import { PageHeader } from '@/components/layout/page-header'
import { SidebarNav } from './components/sidebar-nav'

export function Settings() {
  return (
    <>
      <Header>
        <HeaderActions />
      </Header>

      <Main className='pb-16'>
        <div className='[@media(max-height:30rem)]:sr-only'>
          <PageHeader
            title='Settings'
            description='Manage your account preferences, workspace billing, and developer API keys.'
          />
          <Separator className='my-4 lg:my-6' />
        </div>
        <div className='flex flex-col gap-2 lg:flex-row lg:items-start lg:gap-12'>
          <aside className='lg:sticky lg:top-4 lg:w-1/5'>
            <SidebarNav />
          </aside>
          <Outlet />
        </div>
      </Main>
    </>
  )
}
