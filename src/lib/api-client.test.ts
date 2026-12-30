import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useAuthStore } from '@/stores/auth-store'
import { ApiError, apiClient, getErrorStatus } from './api-client'

describe('apiClient', () => {
  const fetchMock = vi.fn<typeof fetch>()

  beforeEach(() => {
    vi.stubGlobal('fetch', fetchMock)
    useAuthStore.getState().auth.reset()
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    fetchMock.mockReset()
  })

  it('serializes query params including arrays and attaches Bearer token from auth store', async () => {
    useAuthStore.getState().auth.setAccessToken('jwt-123')
    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify({ items: [1, 2] }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      })
    )

    const result = await apiClient.get<{ items: number[] }>('/api/users', {
      params: { page: 2, status: ['active', 'invited'], empty: undefined },
    })

    expect(result).toEqual({ items: [1, 2] })
    const [url, init] = fetchMock.mock.calls[0]
    expect(url).toBe('/api/users?page=2&status=active&status=invited')
    const headers = new Headers(init?.headers)
    expect(headers.get('Authorization')).toBe('Bearer jwt-123')
    expect(headers.get('Accept')).toBe('application/json')
  })

  it('sends JSON body and forwards AbortSignal', async () => {
    const controller = new AbortController()
    fetchMock.mockResolvedValueOnce(new Response(null, { status: 204 }))

    const res = await apiClient.post(
      '/api/users',
      { username: 'alice' },
      { signal: controller.signal, token: null }
    )

    expect(res).toBeUndefined()
    const [, init] = fetchMock.mock.calls[0]
    const headers = new Headers(init?.headers)
    expect(headers.get('Content-Type')).toBe('application/json')
    expect(headers.get('Authorization')).toBeNull()
    expect(init?.body).toBe(JSON.stringify({ username: 'alice' }))
    expect(init?.signal).toBe(controller.signal)
  })

  it('throws typed ApiError extracting Go message or RFC 7807 title on non-2xx responses', async () => {
    fetchMock.mockResolvedValueOnce(
      new Response(
        JSON.stringify({ code: 'QUOTA_EXCEEDED', message: 'Quota limit hit' }),
        {
          status: 429,
          headers: { 'Content-Type': 'application/json' },
        }
      )
    )

    await expect(apiClient.get('/api/quota')).rejects.toMatchObject({
      name: 'ApiError',
      status: 429,
      code: 'QUOTA_EXCEEDED',
      message: 'Quota limit hit',
    })

    const err = new ApiError(403, 'Forbidden')
    expect(getErrorStatus(err)).toBe(403)
    expect(getErrorStatus({ status: 401 })).toBe(401)
  })

  it('falls back to a safe message instead of dumping raw HTML gateway error pages', async () => {
    fetchMock.mockResolvedValueOnce(
      new Response('<!DOCTYPE html><html><body>502 Bad Gateway</body></html>', {
        status: 502,
        headers: { 'Content-Type': 'text/html' },
      })
    )

    await expect(apiClient.get('/api/health')).rejects.toMatchObject({
      name: 'ApiError',
      status: 502,
      message: 'Something went wrong!',
    })
  })
})
