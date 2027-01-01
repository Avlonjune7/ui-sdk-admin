import { createFileRoute } from '@tanstack/react-router'
import { SignIn2 } from '@/features/auth/sign-in/sign-in-2'
import { signInSearch } from '@/features/auth/sign-in/sign-in-search'

export const Route = createFileRoute('/(auth)/sign-in-2')({
  component: SignIn2,
  validateSearch: signInSearch,
})
