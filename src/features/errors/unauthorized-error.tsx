import { ErrorPage } from './error-page'

export function UnauthorisedError() {
  return (
    <ErrorPage code={401} title='Unauthorized Access'>
      Please log in with the appropriate credentials to access this resource.
    </ErrorPage>
  )
}
