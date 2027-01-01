import { isCancelledError } from '@tanstack/react-query'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useAuthStore } from '@/stores/auth-store'
import { apiClient } from './api-client'
import { createQueryClient, watchSession } from './session-query'

const auth = () => useAuthStore.getState().auth
const user = () => ({
  accountNo: 'A',
  email: 'a@example.org',
  role: ['admin'],
  exp: Date.now() + 60_000,
})
const client = createQueryClient(vi.fn())
const expired = vi.fn()
const request = vi.fn<typeof fetch>()
let stop: () => void

beforeEach(() => {
  vi.stubGlobal('fetch', request)
  vi.stubEnv('VITE_API_BASE_URL', '')
  auth().setSession(user(), 'session')
  stop = watchSession(client, expired)
})

afterEach(() => {
  stop()
  client.clear()
  auth().reset()
  vi.useRealTimers()
  vi.unstubAllGlobals()
  request.mockReset()
  expired.mockClear()
})

describe('session lifecycle', () => {
  it('expires unattended sessions and clears pending requests and private data', async () => {
    vi.useFakeTimers()
    auth().setSession(user(), 'session')
    client.setQueryData(['me'], 'private')
    const pending = client.fetchQuery({
      queryKey: ['pending'],
      queryFn: ({ signal }) =>
        new Promise((_, reject) => {
          signal.addEventListener('abort', () => reject(signal.reason))
        }),
    })
    const result = expect(pending).rejects.toSatisfy(isCancelledError)
    vi.advanceTimersByTime(60_000)
    await result
    expect(client.getQueryCache().getAll()).toHaveLength(0)
    expect(auth()).toMatchObject({
      invalidated: true,
      user: null,
      accessToken: '',
    })
    expect(expired).toHaveBeenCalledOnce()
  })

  it('checks expiry on resume, even before deferred timers fire', async () => {
    vi.useFakeTimers()
    vi.setSystemTime(Date.now() + 120_000)
    request.mockResolvedValueOnce(new Response(null, { status: 204 }))
    await apiClient.get('/me')
    expect(
      new Headers(request.mock.calls[0][1]?.headers).has('Authorization')
    ).toBe(false)
    window.dispatchEvent(new Event('pageshow'))
    expect(expired).toHaveBeenCalledOnce()
    expect(auth().invalidated).toBe(true)
  })

  it.each(['query', 'mutation'])(
    'invalidates the current session for a %s 401',
    async (operation) => {
      request.mockResolvedValueOnce(new Response(null, { status: 401 }))
      const execute = () => apiClient.get('/me')
      const result =
        operation === 'query'
          ? client.fetchQuery({ queryKey: ['me'], queryFn: execute })
          : client
              .getMutationCache()
              .build(client, { mutationFn: execute, onError: vi.fn() })
              .execute(undefined)
      await expect(result).rejects.toMatchObject({ status: 401 })
      expect(expired).toHaveBeenCalledOnce()
      expect(auth().invalidated).toBe(true)
      expect(client.getMutationCache().getAll()).toHaveLength(0)
    }
  )

  it('does not invalidate a new login on a late mutation 401 even if tokens match', async () => {
    let resolve!: (response: Response) => void
    const pendingResponse = new Promise<Response>((done) => {
      resolve = done
    })
    request.mockReturnValueOnce(pendingResponse)
    const pending = client
      .getMutationCache()
      .build(client, {
        mutationFn: () => apiClient.post('/me'),
      })
      .execute(undefined)
    await vi.waitFor(() => expect(request).toHaveBeenCalledOnce())
    auth().setSession({ ...user(), accountNo: 'B' }, 'session')
    expect(request.mock.calls[0][1]?.signal?.aborted).toBe(true)
    resolve(new Response(null, { status: 401 }))
    await expect(pending).rejects.toMatchObject({ status: 401 })
    expect(auth().user?.accountNo).toBe('B')
    expect(expired).not.toHaveBeenCalled()
  })

  it('ignores anonymous, explicit and foreign credentials', async () => {
    request.mockImplementation(async () => new Response(null, { status: 401 }))
    for (const queryFn of [
      () => apiClient.get('/login', { token: null }),
      () => apiClient.get('/test', { token: 'other' }),
      () =>
        apiClient.get('/test', { headers: { Authorization: 'Basic test' } }),
      () => apiClient.get('https://other.example/me'),
    ]) {
      await expect(
        client.fetchQuery({ queryKey: ['external'], queryFn })
      ).rejects.toMatchObject({ status: 401 })
    }
    expect(expired).not.toHaveBeenCalled()
    expect(auth().accessToken).toBe('session')
  })
})
