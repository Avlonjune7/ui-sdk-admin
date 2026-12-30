import {
  ApiError,
  extractApiErrorMessage,
  getErrorStatus,
} from '@/lib/api-client'
import { toast } from '@/components/ui/toast'

export function handleServerError(error: unknown) {
  if (import.meta.env.DEV) {
    // eslint-disable-next-line no-console
    console.log(error)
  }

  let errMsg = 'Something went wrong!'

  if (getErrorStatus(error) === 204) {
    errMsg = 'No content.'
  } else if (error instanceof ApiError) {
    errMsg = extractApiErrorMessage(error.data, error.message || errMsg)
  } else if (
    error &&
    typeof error === 'object' &&
    'response' in error &&
    error.response &&
    typeof error.response === 'object' &&
    'data' in error.response
  ) {
    errMsg = extractApiErrorMessage(error.response.data, errMsg)
  }

  toast.error(errMsg)
}
