import { ErrorPage } from './error-page'

export function NotFoundError() {
  return (
    <ErrorPage code={404} title='Oops! Page Not Found!'>
      It seems like the page you're looking for does not exist or might have
      been removed.
    </ErrorPage>
  )
}
