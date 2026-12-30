import { describe, expect, it } from 'vitest'
import { parseRedirectTarget, sanitizeRedirect } from './redirect'

describe('sanitizeRedirect', () => {
  it('returns / for missing, empty, or whitespace inputs', () => {
    expect(sanitizeRedirect()).toBe('/')
    expect(sanitizeRedirect(null)).toBe('/')
    expect(sanitizeRedirect('')).toBe('/')
    expect(sanitizeRedirect('   ')).toBe('/')
  })

  it('preserves valid internal paths with query and hash', () => {
    expect(sanitizeRedirect('/users?page=2&pageSize=20#active')).toBe(
      '/users?page=2&pageSize=20#active'
    )
    expect(sanitizeRedirect('  /settings/account  ')).toBe('/settings/account')
  })

  it('converts same-origin absolute URLs to relative paths', () => {
    const sameOrigin = `${window.location.origin}/tasks?status=in%20progress#top`
    expect(sanitizeRedirect(sameOrigin)).toBe('/tasks?status=in%20progress#top')
  })

  it('rejects external origins, protocol-relative URLs, backslash bypasses, and dangerous schemes', () => {
    expect(sanitizeRedirect('https://evil.example/phish')).toBe('/')
    expect(sanitizeRedirect('http://evil.example/login')).toBe('/')
    expect(sanitizeRedirect('//evil.example/phish')).toBe('/')
    expect(sanitizeRedirect('/\\evil.example/phish')).toBe('/')
    expect(sanitizeRedirect('javascript:alert(1)')).toBe('/')
    expect(sanitizeRedirect('data:text/html,<script>alert(1)</script>')).toBe(
      '/'
    )
  })
})

describe('parseRedirectTarget', () => {
  it('parses pathname, typed query params, repeated keys, and hash', () => {
    expect(
      parseRedirectTarget(
        '/users?page=2&filter=alice&role=admin&role=manager#table'
      )
    ).toEqual({
      to: '/users',
      search: {
        page: 2,
        filter: 'alice',
        role: ['admin', 'manager'],
      },
      hash: 'table',
    })
  })

  it('falls back to root target for malicious redirect inputs', () => {
    expect(parseRedirectTarget('https://evil.example/users?page=2')).toEqual({
      to: '/',
    })
    expect(parseRedirectTarget('//evil.example')).toEqual({
      to: '/',
    })
  })
})
