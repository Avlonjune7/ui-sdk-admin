import { createFileRoute } from '@tanstack/react-router'
import { ComingSoon } from '@/components/coming-soon'
import { AppHeader } from '@/components/layout/app-header'

export const Route = createFileRoute('/_authenticated/help-center/')({
  component: function HelpCenterPage() {
    return (
      <>
        <AppHeader />
        <ComingSoon />
      </>
    )
  },
})
