import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'

import { getDashboardPathForRole, useAuth } from '@/features/auth/AuthContext'
import type { UserRole } from '@/types/auth'

interface ProtectedRouteProps {
  children: ReactNode
  allowedRole?: UserRole
}

export function ProtectedRoute({ children, allowedRole }: ProtectedRouteProps) {
  const { isAuthenticated, role } = useAuth()
  const location = useLocation()

  if (!isAuthenticated) {
    const signInPath = allowedRole === 'tourist' ? '/tourist/signin' : '/signin'
    return <Navigate to={signInPath} replace state={{ from: location }} />
  }

  if (allowedRole && role !== allowedRole) {
    return <Navigate to={getDashboardPathForRole(role)} replace />
  }

  return <>{children}</>
}
