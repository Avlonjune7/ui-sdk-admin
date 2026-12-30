import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ApiError } from './api-client'
import { handleServerError } from './handle-server-error'

const toastError = vi.hoisted(() => vi.fn())

vi.mock('@/components/ui/toast', () => ({
  toast: {
    error: toastError,
  },
}))

beforeEach(() => {
  vi.mocked(toastError).mockClear()
})

describe('handleServerError', () => {
  it('shows a generic message when the error is not recognised', () => {
    handleServerError(new Error('network'))

    expect(toastError).toHaveBeenCalledWith('Something went wrong!')
  })

  it('maps a plain object with status 204 to the no-content message', () => {
    handleServerError({ status: 204 })

    expect(toastError).toHaveBeenCalledWith('No content.')
  })

  it('prefers RFC 7807 title or Go message from ApiError data', () => {
    handleServerError(
      new ApiError(422, 'Validation failed', { title: 'Validation failed' })
    )
    expect(toastError).toHaveBeenCalledWith('Validation failed')

    toastError.mockClear()
    handleServerError(
      new ApiError(400, 'Invalid role', { message: 'Invalid role' })
    )
    expect(toastError).toHaveBeenCalledWith('Invalid role')
  })

  it('falls back to the generic message when response data has empty title/message', () => {
    handleServerError(new ApiError(500, '', { title: '' }))

    expect(toastError).toHaveBeenCalledWith('Something went wrong!')
  })

  it('logs the error to the console in development', () => {
    const log = vi.spyOn(console, 'log').mockImplementation(() => {})
    const err = new Error('logged')

    handleServerError(err)

    expect(log).toHaveBeenCalledTimes(1)
    expect(log).toHaveBeenCalledWith(err)

    log.mockRestore()
  })

  it('does not log the error to the console in production', () => {
    vi.stubEnv('DEV', false)

    const log = vi.spyOn(console, 'log').mockImplementation(() => {})
    const err = new Error('not logged')

    handleServerError(err)

    expect(log).not.toHaveBeenCalled()

    log.mockRestore()
  })
})
