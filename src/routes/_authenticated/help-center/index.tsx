import { createFileRoute } from '@tanstack/react-router'
import { ComingSoon } from '@/components/coming-soon'
import { Header } from '@/components/layout/header'
import { HeaderActions } from '@/components/layout/header-actions'

function HelpCenterPage() {
  return (
    <>
      <Header>
        <HeaderActions />
      </Header>
      <ComingSoon />
    </>
  )
}

export const Route = createFileRoute('/_authenticated/help-center/')({
  component: HelpCenterPage,
})
