import { createRef } from 'react'
import { expect, it } from 'vitest'
import { render } from 'vitest-browser-react'
import { page } from 'vitest/browser'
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
  const page = screen.getByTestId('page').element()
  const list = screen.getByTestId('list').element()
  expect(ref.current).toBe(header.element())

  list.scrollTop = 40
  await new Promise(requestAnimationFrame)
  expect(list.scrollTop).toBe(40)
  await expect.element(header).toHaveClass('shadow-none')

  page.scrollTop = 20
  await expect.element(header).toHaveClass('shadow-xs')
  list.scrollTop = 0
  await new Promise(requestAnimationFrame)
  await expect.element(header).toHaveClass('shadow-xs')

  page.scrollTop = 10
  await expect.element(header).toHaveClass('shadow-none')
  await screen.unmount()
  expect(ref.current).toBeNull()
})

it('hides duplicate header SidebarTrigger when desktop sidebar is expanded and reveals it when collapsed', async () => {
  await page.viewport(1280, 900)
  const expanded = await render(
    <SidebarProvider defaultOpen>
      <Header>
        <span>Topbar content</span>
      </Header>
    </SidebarProvider>
  )
  await expect
    .element(expanded.getByRole('button', { name: 'Toggle Sidebar' }))
    .not.toBeInTheDocument()
  await expanded.unmount()

  const collapsed = await render(
    <SidebarProvider defaultOpen={false}>
      <Header>
        <span>Topbar content</span>
      </Header>
    </SidebarProvider>
  )
  await expect
    .element(collapsed.getByRole('button', { name: 'Toggle Sidebar' }))
    .toBeVisible()
})
