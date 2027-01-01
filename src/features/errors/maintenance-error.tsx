import { Button } from '@/components/ui/button'
import { ErrorPage } from './error-page'

export function MaintenanceError() {
  return (
    <ErrorPage
      code={503}
      title='Website is under maintenance!'
      action={<Button variant='secondary'>Learn more</Button>}
    >
      The site is not available at the moment. We'll be back online shortly.
    </ErrorPage>
  )
}
