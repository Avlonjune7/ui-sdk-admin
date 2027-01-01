import { MutationCache, QueryCache, QueryClient } from '@tanstack/react-query'
import { useAuthStore } from '@/stores/auth-store'
import { ApiError, getErrorStatus } from '@/lib/api-client'
import { handleServerError } from '@/lib/handle-server-error'
import { toast } from '@/components/ui/toast'

function unauthorizedSession(error: unknown) {
  return error instanceof ApiError && error.status === 401
    ? error.sessionSignal
    : undefined
}

function handleUnauthorized(error: unknown) {
  const { auth } = useAuthStore.getState()
  // Each login has its own signal even when a backend reuses the token.
  if (auth.signal === unauthorizedSession(error)) auth.invalidate()
}

export function createQueryClient(onServerError: (status: 403 | 500) => void) {
  return new QueryClient({
    defaultOptions: {
      queries: {
        retry: (failureCount, error) => {
          if (import.meta.env.DEV || failureCount > 3) return false
          const status = getErrorStatus(error)
          return (
            status === undefined ||
            status < 400 ||
            status >= 500 ||
            status === 408 ||
            status === 429
          )
        },
        refetchOnWindowFocus: import.meta.env.PROD,
        staleTime: 10_000,
      },
      mutations: {
        onError(error) {
          if (error?.name === 'AbortError' || unauthorizedSession(error)) return
          if (getErrorStatus(error) === 304) {
            toast.error('Content not modified!')
            return
          }
          handleServerError(error)
        },
      },
    },
    // Unlike defaultOptions, cache callbacks cannot be replaced by a local onError.
    mutationCache: new MutationCache({ onError: handleUnauthorized }),
    queryCache: new QueryCache({
      onError(error) {
        handleUnauthorized(error)
        const status = getErrorStatus(error)
        if (status === 403 || status === 500) {
          toast.error(
            status === 403 ? 'Access forbidden!' : 'Internal Server Error!'
          )
          if (import.meta.env.PROD) onServerError(status)
        }
      },
    }),
  })
}

export function watchSession(client: QueryClient, onExpired: () => void) {
  let timer: number | undefined
  function checkExpiry() {
    window.clearTimeout(timer)
    const { auth } = useAuthStore.getState()
    if (!auth.user) return
    const delay = auth.user.exp - Date.now()
    if (!Number.isFinite(delay) || delay <= 0) {
      auth.invalidate()
      return
    }
    timer = window.setTimeout(checkExpiry, Math.min(delay, 2_147_483_647))
  }

  const unsubscribe = useAuthStore.subscribe(({ auth }, previous) => {
    if (auth.signal === previous.auth.signal) return
    client.clear()
    checkExpiry()
    if (auth.invalidated && previous.auth.accessToken) onExpired()
  })
  checkExpiry()
  window.addEventListener('focus', checkExpiry)
  window.addEventListener('pageshow', checkExpiry)
  document.addEventListener('visibilitychange', checkExpiry)
  return () => {
    unsubscribe()
    window.clearTimeout(timer)
    window.removeEventListener('focus', checkExpiry)
    window.removeEventListener('pageshow', checkExpiry)
    document.removeEventListener('visibilitychange', checkExpiry)
  }
}
