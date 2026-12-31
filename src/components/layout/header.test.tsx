import { createRef } from 'react'
import { clearCookies } from '@/test-utils/cookies'
import { expect, it } from 'vitest'
import { render } from 'vitest-browser-react'
import { page } from 'vitest/browser'
import { setCookie } from '@/lib/cookies'
import { LayoutProvider } from '@/context/layout-provider'
import { SidebarProvider } from '@/components/ui/sidebar'
import { Header } from './header'

it('exposes the header ref and only elevates for its own scroll ancestors', async () => {
  const ref = createRef<HTMLElement>()
  const screen = await render(
    <SidebarProvider>
      <div data-testid='page' style={{ height: 150, overflow: 'auto' }}>
        <Header fixed ref={ref} />
        <div data-testid='list' style={{ height: 100, overflow: 'auto' }}>
          <div style={{ height: 400 }} />
        </div>
        <div style={{ height: 400 }} />
      </div>
    </SidebarProvider>
  )
  const header = screen.getByRole('banner')
  const pageEl = screen.getByTestId('page').element()
  const list = screen.getByTestId('list').element()
  expect(ref.current).toBe(header.element())

  list.scrollTop = 40
  await new Promise(requestAnimationFrame)
  expect(list.scrollTop).toBe(40)
  await expect.element(header).toHaveClass('shadow-none')

  pageEl.scrollTop = 20
  await expect.element(header).toHaveClass('shadow-xs')
  list.scrollTop = 0
  await new Promise(requestAnimationFrame)
  await expect.element(header).toHaveClass('shadow-xs')

  pageEl.scrollTop = 10
  await expect.element(header).toHaveClass('shadow-none')
  await screen.unmount()
  expect(ref.current).toBeNull()
})

it('keeps desktop icon-rail trigger out of Header and only surfaces fallback trigger for offcanvas or mobile', async () => {
  clearCookies()
  await page.viewport(1280, 900)

  const iconCollapsed = await render(
    <LayoutProvider>
      <SidebarProvider defaultOpen={false}>
        <Header>
          <span>Topbar content</span>
        </Header>
      </SidebarProvider>
    </LayoutProvider>
  )
  await expect
    .element(iconCollapsed.getByRole('button', { name: 'Toggle Sidebar' }))
    .not.toBeInTheDocument()
  await iconCollapsed.unmount()

  setCookie('layout_collapsible', 'offcanvas')
  const offcanvasCollapsed = await render(
    <LayoutProvider>
      <SidebarProvider defaultOpen={false}>
        <Header>
          <span>Topbar content</span>
        </Header>
      </SidebarProvider>
    </LayoutProvider>
  )
  await expect
    .element(offcanvasCollapsed.getByRole('button', { name: 'Toggle Sidebar' }))
    .toBeVisible()
  await offcanvasCollapsed.unmount()
  clearCookies()
})
