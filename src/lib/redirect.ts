type RedirectTarget = {
  to: string
  search?: Record<string, unknown>
  hash?: string
}

function parseSearchValue(raw: string): unknown {
  if (raw === '') return ''
  try {
    return JSON.parse(raw)
  } catch {
    return raw
  }
}

function resolveRedirect(raw?: string | null): URL | undefined {
  if (typeof raw !== 'string') return
  const trimmed = raw.trim()
  const origin =
    typeof window !== 'undefined' ? window.location.origin : undefined
  const internal = /^\/(?![\\/])/.test(trimmed)
  if (!internal && !(origin && /^https?:\/\//i.test(trimmed))) return

  const base = origin ?? 'http://internal.local'
  try {
    const url = new URL(trimmed, base)
    // Resolving dot segments can turn an internal path into a double-slash path.
    if (url.origin === base && !url.pathname.startsWith('//')) return url
  } catch {
    return
  }
}

export function sanitizeRedirect(raw?: string | null): string {
  const url = resolveRedirect(raw)
  return url ? `${url.pathname}${url.search}${url.hash}` : '/'
}

export function parseRedirectTarget(raw?: string | null): RedirectTarget {
  const url = resolveRedirect(raw)
  if (!url) return { to: '/' }
  const to = url.pathname || '/'

  const searchEntries = Array.from(url.searchParams.keys())
  let search: Record<string, unknown> | undefined
  if (searchEntries.length > 0) {
    search = {}
    for (const key of new Set(searchEntries)) {
      const all = url.searchParams.getAll(key)
      search[key] =
        all.length > 1
          ? all.map(parseSearchValue)
          : parseSearchValue(all[0] ?? '')
    }
  }

  const hash = url.hash ? url.hash.slice(1) : undefined

  return {
    to,
    ...(search ? { search } : {}),
    ...(hash ? { hash } : {}),
  }
}
