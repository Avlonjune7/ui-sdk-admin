import { type ReactNode } from 'react'
import { useHasRole } from '@/stores/auth-store'

type CanProps = {
  /** Allowed role identifiers. Empty or omitted allows everyone. */
  roles?: readonly string[]
  fallback?: ReactNode
  children: ReactNode
}

export function Can({ roles, fallback = null, children }: CanProps) {
  const allowed = useHasRole(roles)
  return <>{allowed ? children : fallback}</>
}
