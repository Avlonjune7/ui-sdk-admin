import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useAuthStore } from '@/stores/auth-store'
import { ApiError, apiClient, getErrorStatus } from './api-client'

describe('apiClient', () => {
  const fetchMock = vi.fn<typeof fetch>()

  beforeEach(() => {
    vi.stubEnv('VITE_API_BASE_URL', '')
    vi.stubGlobal('fetch', fetchMock)
    useAuthStore.getState().auth.reset()
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    fetchMock.mockReset()
    useAuthStore.getState().auth.reset()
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

  it('inserts params before the fragment and keeps existing query values', async () => {
    fetchMock.mockResolvedValueOnce(new Response(null, { status: 204 }))
    await apiClient.get('/api/users?sort=name#results', { params: { page: 2 } })
    expect(fetchMock.mock.calls[0][0]).toBe(
      '/api/users?sort=name&page=2#results'
    )
  })

  it.each([
    ['https://other.example/api', null],
    ['//other.example/api', null],
    ['/\\other.example/api', null],
    [`${window.location.origin}/api`, 'Bearer session'],
  ])(
    'checks the resolved origin before attaching a session to %s',
    async (path, expected) => {
      useAuthStore.getState().auth.setAccessToken('session')
      fetchMock.mockResolvedValueOnce(new Response(null, { status: 204 }))
      await apiClient.get(path)
      expect(
        new Headers(fetchMock.mock.calls[0][1]?.headers).get('Authorization')
      ).toBe(expected)
    }
  )

  it('limits the inherited token to the configured API origin and supports per-request credentials', async () => {
    vi.stubEnv('VITE_API_BASE_URL', 'https://api.example/v1/')
    useAuthStore.getState().auth.setAccessToken('session')
    fetchMock.mockResolvedValue(new Response(null, { status: 204 }))
    await apiClient.get('/me')
    await apiClient.get(`${window.location.origin}/public`)
    await apiClient.get('https://api.example:8443/me')
    await apiClient.get('https://other.example/me', { token: 'custom' })
    await apiClient.get('/me', { headers: { Authorization: 'Basic custom' } })
    await apiClient.get('/me', {
      token: null,
      headers: { authorization: 'Basic custom' },
    })
    expect(fetchMock.mock.calls[0][0]).toBe('https://api.example/v1/me')
    expect(
      fetchMock.mock.calls.map(([, init]) =>
        new Headers(init?.headers).get('Authorization')
      )
    ).toEqual([
      'Bearer session',
      null,
      null,
      'Bearer custom',
      'Basic custom',
      null,
    ])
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

  it('extracts the RFC 7807 title and preserves problem details', async () => {
    const problem = {
      title: 'Bad input',
      detail: 'Missing username',
      status: 422,
    }
    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify(problem), {
        status: 422,
        headers: { 'Content-Type': 'application/problem+json; charset=utf-8' },
      })
    )
    await expect(apiClient.get('/api/users')).rejects.toMatchObject({
      name: 'ApiError',
      status: 422,
      message: problem.title,
      data: problem,
    })
  })

  it('throws typed ApiError extracting the Go message on non-2xx responses', async () => {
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
