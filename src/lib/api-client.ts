import { getSessionToken, useAuthStore } from '@/stores/auth-store'

type QueryParamPrimitive = string | number | boolean
type QueryParamValue =
  | QueryParamPrimitive
  | readonly QueryParamPrimitive[]
  | null
  | undefined

type ApiRequestOptions = Omit<RequestInit, 'body'> & {
  body?: unknown
  params?: Record<string, QueryParamValue>
  /** Override auth token; pass `null` to omit the Authorization header. */
  token?: string | null
}

export class ApiError extends Error {
  readonly status: number
  readonly data: unknown
  readonly code?: string
  readonly sessionSignal?: AbortSignal

  constructor(
    status: number,
    message: string,
    data?: unknown,
    code?: string,
    sessionSignal?: AbortSignal
  ) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.data = data
    this.code = code
    this.sessionSignal = sessionSignal
  }
}

const HTML_PAYLOAD_RE = /^\s*(?:<!doctype\s+html|<html[\s>])/i

export function extractApiErrorMessage(
  data: unknown,
  fallback = 'Something went wrong!'
): string {
  if (typeof data === 'string') {
    const trimmed = data.trim()
    if (trimmed.length > 0 && !HTML_PAYLOAD_RE.test(trimmed)) {
      return trimmed
    }
    return fallback
  }
  if (data && typeof data === 'object') {
    const record = data as Record<string, unknown>
    for (const key of ['title', 'message', 'detail'] as const) {
      const val = record[key]
      if (typeof val === 'string' && val.trim().length > 0) {
        return val.trim()
      }
    }
    const errField = record.error
    if (typeof errField === 'string' && errField.trim().length > 0) {
      return errField.trim()
    }
    if (errField && typeof errField === 'object') {
      const nestedMsg = (errField as Record<string, unknown>).message
      if (typeof nestedMsg === 'string' && nestedMsg.trim().length > 0) {
        return nestedMsg.trim()
      }
    }
  }
  return fallback
}

export function getErrorStatus(error: unknown): number | undefined {
  if (error instanceof ApiError) return error.status
  if (error && typeof error === 'object') {
    if ('status' in error && typeof error.status === 'number') {
      return error.status
    }
    if (
      'response' in error &&
      error.response &&
      typeof error.response === 'object' &&
      'status' in error.response &&
      typeof error.response.status === 'number'
    ) {
      return error.response.status
    }
  }
  return undefined
}

function buildUrl(
  base: string,
  path: string,
  params?: Record<string, QueryParamValue>
): string {
  const normalizedPath = /^https?:\/\//i.test(path)
    ? path
    : `${base}${path.startsWith('/') ? path : `/${path}`}`

  if (!params) return normalizedPath

  const searchParams = new URLSearchParams()
  for (const [key, raw] of Object.entries(params)) {
    if (raw === undefined || raw === null) continue
    if (Array.isArray(raw)) {
      for (const item of raw) {
        searchParams.append(key, String(item))
      }
    } else {
      searchParams.set(key, String(raw))
    }
  }

  const qs = searchParams.toString()
  if (!qs) return normalizedPath
  const [target] = normalizedPath.split('#', 1)
  const hash = normalizedPath.slice(target.length)
  return `${target}${target.includes('?') ? '&' : '?'}${qs}${hash}`
}

function isRawBody(body: unknown): body is BodyInit {
  return (
    typeof body === 'string' ||
    body instanceof FormData ||
    body instanceof URLSearchParams ||
    body instanceof Blob ||
    body instanceof ArrayBuffer ||
    ArrayBuffer.isView(body)
  )
}

async function request<T>(
  path: string,
  options: ApiRequestOptions = {}
): Promise<T> {
  const { body, headers: initHeaders, params, token, ...rest } = options
  const base = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/+$/, '')
  const url = buildUrl(base, path, params)
  const headers = new Headers(initHeaders)

  if (!headers.has('Accept')) {
    headers.set('Accept', 'application/json')
  }

  let sessionSignal: AbortSignal | undefined
  if (token === null) {
    headers.delete('Authorization')
  } else if (!headers.has('Authorization')) {
    // Only the configured API origin can inherit the session credential.
    const apiOrigin = new URL(base, window.location.origin).origin
    const isApi = new URL(url, document.baseURI).origin === apiOrigin
    const auth = useAuthStore.getState().auth
    const bearer = token ?? (isApi ? getSessionToken(auth) : undefined)
    if (bearer && token === undefined) {
      sessionSignal = auth.signal
      rest.signal = rest.signal
        ? AbortSignal.any([rest.signal, sessionSignal])
        : sessionSignal
    }
    if (bearer) headers.set('Authorization', `Bearer ${bearer}`)
  }

  let serializedBody: BodyInit | undefined
  if (body !== undefined) {
    if (isRawBody(body)) {
      serializedBody = body
    } else {
      if (!headers.has('Content-Type')) {
        headers.set('Content-Type', 'application/json')
      }
      serializedBody = JSON.stringify(body)
    }
  }

  const response = await fetch(url, {
    ...rest,
    headers,
    body: serializedBody,
    credentials: rest.credentials ?? 'same-origin',
  })

  if (response.status === 204) {
    return undefined as T
  }

  const contentType = response.headers.get('content-type') ?? ''
  const isJson =
    contentType.includes('application/json') || contentType.includes('+json')
  const text = await response.text()
  let data: unknown = undefined
  if (text.length > 0) {
    if (isJson) {
      try {
        data = JSON.parse(text)
      } catch {
        data = text
      }
    } else {
      data = text
    }
  }

  if (!response.ok) {
    const code =
      data &&
      typeof data === 'object' &&
      typeof (data as Record<string, unknown>).code === 'string'
        ? ((data as Record<string, unknown>).code as string)
        : undefined
    throw new ApiError(
      response.status,
      extractApiErrorMessage(data, 'Something went wrong!'),
      data,
      code,
      // A cross-origin redirect may have stripped the session credential.
      !response.url ||
        new URL(response.url).origin === new URL(url, document.baseURI).origin
        ? sessionSignal
        : undefined
    )
  }

  return data as T
}

export const apiClient = {
  request,
  get: <T>(
    path: string,
    options?: Omit<ApiRequestOptions, 'body' | 'method'>
  ) => request<T>(path, { ...options, method: 'GET' }),
  post: <T>(
    path: string,
    body?: unknown,
    options?: Omit<ApiRequestOptions, 'body' | 'method'>
  ) => request<T>(path, { ...options, method: 'POST', body }),
  put: <T>(
    path: string,
    body?: unknown,
    options?: Omit<ApiRequestOptions, 'body' | 'method'>
  ) => request<T>(path, { ...options, method: 'PUT', body }),
  patch: <T>(
    path: string,
    body?: unknown,
    options?: Omit<ApiRequestOptions, 'body' | 'method'>
  ) => request<T>(path, { ...options, method: 'PATCH', body }),
  delete: <T>(
    path: string,
    options?: Omit<ApiRequestOptions, 'body' | 'method'>
  ) => request<T>(path, { ...options, method: 'DELETE' }),
}
