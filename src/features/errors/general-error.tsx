import { ErrorPage } from './error-page'

type GeneralErrorProps = React.HTMLAttributes<HTMLDivElement> & {
  minimal?: boolean
}

export function GeneralError({ className, minimal }: GeneralErrorProps) {
  return (
    <ErrorPage
      code={500}
      title="Oops! Something went wrong :')"
      className={className}
      minimal={minimal}
    >
      We apologize for the inconvenience. Please try again later.
    </ErrorPage>
  )
}
