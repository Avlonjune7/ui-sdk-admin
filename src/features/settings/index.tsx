import { Outlet } from '@tanstack/react-router'
import { Separator } from '@/components/ui/separator'
import { AppHeader } from '@/components/layout/app-header'
import { Main } from '@/components/layout/main'
import { PageHeader } from '@/components/layout/page-header'
import { SidebarNav } from './components/sidebar-nav'

export function Settings() {
  return (
    <>
      <AppHeader />

      <Main className='pb-16'>
        <div className='max-w-5xl'>
          <div className='short:sr-only'>
            <PageHeader
              title='Settings'
              description='Manage your account preferences, workspace billing, and developer API keys.'
            />
            <Separator className='my-4 lg:my-6' />
          </div>
          <div className='flex flex-col gap-4 lg:flex-row lg:items-start lg:gap-10'>
            <aside className='lg:sticky lg:top-4 lg:w-52 lg:shrink-0'>
              <SidebarNav />
            </aside>
            <Outlet />
          </div>
        </div>
      </Main>
    </>
  )
}
