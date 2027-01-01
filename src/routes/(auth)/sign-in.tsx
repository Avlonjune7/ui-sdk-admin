import { createFileRoute } from '@tanstack/react-router'
import { SignIn } from '@/features/auth/sign-in'
import { signInSearch } from '@/features/auth/sign-in/sign-in-search'

export const Route = createFileRoute('/(auth)/sign-in')({
  component: SignIn,
  validateSearch: signInSearch,
})
