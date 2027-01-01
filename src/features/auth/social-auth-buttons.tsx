import { IconFacebook, IconGithub } from '@/assets/brand-icons'
import { Button } from '@/components/ui/button'

export function SocialAuthButtons({ disabled }: { disabled: boolean }) {
  return (
    <>
      <div className='my-2 flex items-center gap-2 text-xs text-muted-foreground uppercase before:flex-1 before:border-t before:border-border after:flex-1 after:border-t after:border-border'>
        Or continue with
      </div>
      <div className='grid grid-cols-[repeat(auto-fit,minmax(7.5rem,1fr))] gap-2'>
        <Button variant='secondary' type='button' disabled={disabled}>
          <IconGithub /> GitHub
        </Button>
        <Button variant='secondary' type='button' disabled={disabled}>
          <IconFacebook /> Facebook
        </Button>
      </div>
    </>
  )
}
