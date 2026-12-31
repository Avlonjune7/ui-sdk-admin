import { createFileRoute } from '@tanstack/react-router'
import { ComingSoon } from '@/components/coming-soon'
import { Header } from '@/components/layout/header'
import { HeaderActions } from '@/components/layout/header-actions'

export const Route = createFileRoute('/_authenticated/help-center/')({
  component: function HelpCenterPage() {
    return (
      <>
        <Header>
          <HeaderActions />
        </Header>
        <ComingSoon />
      </>
    )
  },
})
