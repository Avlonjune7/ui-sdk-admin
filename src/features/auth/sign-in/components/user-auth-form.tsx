import { useRef } from 'react'
import { z } from 'zod'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link, useNavigate } from '@tanstack/react-router'
import { Loader2, LogIn } from 'lucide-react'
import { useAuthStore } from '@/stores/auth-store'
import { parseRedirectTarget } from '@/lib/redirect'
import { sleep, cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { toast } from '@/components/ui/toast'
import { PasswordInput } from '@/components/password-input'
import { SocialAuthButtons } from '../../social-auth-buttons'

const formSchema = z.object({
  email: z.email({
    error: (iss) => (iss.input === '' ? 'Please enter your email.' : undefined),
  }),
  password: z
    .string()
    .min(1, 'Please enter your password.')
    .min(7, 'Password must be at least 7 characters long.'),
})

interface UserAuthFormProps extends React.HTMLAttributes<HTMLFormElement> {
  redirectTo?: string
}

export function UserAuthForm({
  className,
  redirectTo,
  ...props
}: UserAuthFormProps) {
  const formRef = useRef<HTMLFormElement>(null)
  const navigate = useNavigate()
  const { auth } = useAuthStore()

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  })

  const { isSubmitting } = form.formState

  async function onSubmit(data: z.infer<typeof formSchema>) {
    await sleep(2000)
    if (!formRef.current) return

    const mockUser = {
      accountNo: 'ACC001',
      email: data.email,
      role: ['user'],
      exp: Date.now() + 24 * 60 * 60 * 1000,
    }
    auth.setSession(mockUser, 'mock-access-token')
    toast.success(`Welcome back, ${data.email}!`)
    navigate({ ...parseRedirectTarget(redirectTo), replace: true })
  }

  return (
    <Form {...form}>
      <form
        ref={formRef}
        onSubmit={(event) => form.handleSubmit(onSubmit)(event)}
        className={cn('grid gap-3', className)}
        {...props}
      >
        <FormField
          control={form.control}
          name='email'
          render={({ field }) => (
            <FormItem>
              <FormLabel>Email</FormLabel>
              <FormControl>
                <Input placeholder='name@example.com' {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name='password'
          render={({ field }) => (
            <FormItem className='relative'>
              <FormLabel>Password</FormLabel>
              <FormControl>
                <PasswordInput placeholder='********' {...field} />
              </FormControl>
              <FormMessage />
              <Link
                to='/forgot-password'
                className='absolute inset-e-0 -top-0.5 text-sm font-medium text-link-strong underline-offset-4 hover:underline in-data-[slot=card]:text-link'
              >
                Forgot password?
              </Link>
            </FormItem>
          )}
        />
        <Button
          type='submit'
          className='mt-2'
          disabled={isSubmitting}
          focusableWhenDisabled
        >
          {isSubmitting ? <Loader2 className='animate-spin' /> : <LogIn />}
          Sign in
        </Button>

        <SocialAuthButtons disabled={isSubmitting} />
      </form>
    </Form>
  )
}
