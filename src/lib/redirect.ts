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

export function sanitizeRedirect(raw?: string | null): string {
  if (!raw) return '/'
  const trimmed = raw.trim()
  if (!trimmed) return '/'

  // Allow strictly internal single-slash relative URLs (reject `//evil.com` and `/\evil.com`).
  if (
    trimmed.startsWith('/') &&
    !trimmed.startsWith('//') &&
    !trimmed.startsWith('/\\')
  ) {
    return trimmed
  }

  if (typeof window !== 'undefined' && /^https?:\/\//i.test(trimmed)) {
    try {
      const parsed = new URL(trimmed)
      if (parsed.origin === window.location.origin) {
        return `${parsed.pathname || '/'}${parsed.search}${parsed.hash}`
      }
    } catch {
      return '/'
    }
  }

  return '/'
}

export function parseRedirectTarget(raw?: string | null): RedirectTarget {
  const safe = sanitizeRedirect(raw)
  const url = new URL(safe, 'http://internal.local')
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
