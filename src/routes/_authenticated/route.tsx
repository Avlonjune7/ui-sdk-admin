import { createFileRoute, redirect } from '@tanstack/react-router'
import { getSessionToken, useAuthStore } from '@/stores/auth-store'
import { AuthenticatedLayout } from '@/components/layout/authenticated-layout'

export const Route = createFileRoute('/_authenticated')({
  beforeLoad: ({ location }) => {
    if (import.meta.env.VITE_AUTH_REQUIRED !== 'true') return

    if (!getSessionToken(useAuthStore.getState().auth)) {
      throw redirect({
        to: '/sign-in',
        search: { redirect: location.href },
      })
    }
  },
  component: AuthenticatedLayout,
})
