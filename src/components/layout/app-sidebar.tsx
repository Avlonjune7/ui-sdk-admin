import { useLayout } from '@/context/layout-provider'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
  SidebarTrigger,
  useSidebar,
} from '@/components/ui/sidebar'
import { sidebarData } from './data/sidebar-data'
import { NavGroup } from './nav-group'
import { NavUser } from './nav-user'

export function AppSidebar() {
  const { collapsible, variant } = useLayout()
  const { isMobile } = useSidebar()
  const BrandLogo = sidebarData.brand.logo

  return (
    <Sidebar collapsible={collapsible} variant={variant} rail={<SidebarRail />}>
      <SidebarHeader className='flex-row items-center justify-between gap-2 px-3 py-3 group-data-[collapsible=icon]:flex-col group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:gap-2 group-data-[collapsible=icon]:px-2 group-data-[collapsible=icon]:py-2.5'>
        <div className='flex min-w-0 items-center gap-2.5 select-none'>
          <div className='flex aspect-square size-8 shrink-0 items-center justify-center rounded-lg border bg-background text-foreground'>
            <BrandLogo className='size-4' aria-hidden='true' />
          </div>
          <div className='grid flex-1 text-start text-sm leading-tight group-data-[collapsible=icon]:hidden'>
            <span className='truncate font-semibold'>
              {sidebarData.brand.name}
            </span>
            <span className='truncate text-xs text-muted-foreground'>
              {sidebarData.brand.subtitle}
            </span>
          </div>
        </div>
        {!isMobile && (
          <SidebarTrigger className='size-7 shrink-0 text-muted-foreground group-data-[collapsible=icon]:size-8 hover:text-foreground' />
        )}
      </SidebarHeader>
      <SidebarContent>
        {sidebarData.navGroups.map((props) => (
          <NavGroup key={props.title} {...props} />
        ))}
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={sidebarData.user} />
      </SidebarFooter>
    </Sidebar>
  )
}
