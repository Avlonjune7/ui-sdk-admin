import { StrictMode } from 'react'
import ReactDOM from 'react-dom/client'
import { QueryClientProvider } from '@tanstack/react-query'
import { RouterProvider, createRouter } from '@tanstack/react-router'
import { createQueryClient, watchSession } from '@/lib/session-query'
import { toast } from '@/components/ui/toast'
import { ThemeProvider } from './context/theme-provider'
// Generated Routes
import { routeTree } from './routeTree.gen'
// Styles
import './styles/index.css'

const queryClient = createQueryClient((status) => {
  router.navigate({
    to: status === 403 ? '/403' : '/500',
    replace: status === 403,
  })
})

// Create a new router instance
const router = createRouter({
  routeTree,
  context: { queryClient },
  notFoundMode: 'root',
  defaultPreload: 'intent',
  defaultPreloadStaleTime: 0,
})

const stopWatching = watchSession(queryClient, () => {
  const { pathname, href } = router.history.location
  if (pathname === '/sign-in' || pathname === '/sign-in-2') return
  toast.error('Session expired!')
  router.navigate({ to: '/sign-in', search: { redirect: href }, replace: true })
})
if (import.meta.hot) import.meta.hot.dispose(stopWatching)

// Register the router instance for type safety
declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}

// Render the app
const rootElement = document.getElementById('root')!
if (!rootElement.innerHTML) {
  const root = ReactDOM.createRoot(rootElement)
  root.render(
    <StrictMode>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider>
          <RouterProvider router={router} />
        </ThemeProvider>
      </QueryClientProvider>
    </StrictMode>
  )
}
