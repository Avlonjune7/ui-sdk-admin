import { ErrorPage } from './error-page'

export function ForbiddenError() {
  return (
    <ErrorPage code={403} title='Access Forbidden'>
      You don't have the necessary permission to view this resource.
    </ErrorPage>
  )
}
