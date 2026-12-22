import { lazy, Suspense, type ComponentType, type ReactNode } from 'react'
import { createBrowserRouter, Navigate } from 'react-router-dom'

import { ProtectedRoute } from '@/components/common/ProtectedRoute'
import { RouteFallback } from '@/components/common/RouteFallback'

function lazyNamed<TModule, TKey extends keyof TModule>(
  loader: () => Promise<TModule>,
  exportName: TKey,
) {
  return lazy(async () => {
    const mod = await loader()
    return { default: mod[exportName] as ComponentType }
  })
}

const LandingPage = lazyNamed(
  () => import('@/features/landing/LandingPage'),
  'LandingPage',
)
const RegisterPage = lazyNamed(
  () => import('@/features/auth/RegisterPage'),
  'RegisterPage',
)
const SignInPage = lazyNamed(
  () => import('@/features/auth/SignInPage'),
  'SignInPage',
)
const TouristSignUpPage = lazyNamed(
  () => import('@/features/auth/TouristSignUpPage'),
  'TouristSignUpPage',
)
const TouristSignInPage = lazyNamed(
  () => import('@/features/auth/TouristSignInPage'),
  'TouristSignInPage',
)
const TouristDashboardShell = lazyNamed(
  () => import('@/features/tourist/TouristDashboardShell'),
  'TouristDashboardShell',
)
const TouristOverviewPage = lazyNamed(
  () => import('@/features/tourist/TouristOverviewPage'),
  'TouristOverviewPage',
)
const TouristDoctorsPage = lazyNamed(
  () => import('@/features/tourist/TouristDoctorsPage'),
  'TouristDoctorsPage',
)
const TouristProfilePage = lazyNamed(
  () => import('@/features/tourist/TouristProfilePage'),
  'TouristProfilePage',
)
const DashboardShell = lazyNamed(
  () => import('@/features/dashboard/DashboardShell'),
  'DashboardShell',
)
const DashboardOverviewPage = lazyNamed(
  () => import('@/features/dashboard/DashboardOverviewPage'),
  'DashboardOverviewPage',
)
const DashboardDoctorsPage = lazyNamed(
  () => import('@/features/dashboard/DashboardDoctorsPage'),
  'DashboardDoctorsPage',
)
const DashboardProfilePage = lazyNamed(
  () => import('@/features/dashboard/DashboardProfilePage'),
  'DashboardProfilePage',
)

function withSuspense(node: ReactNode, compact = false) {
  return <Suspense fallback={<RouteFallback compact={compact} />}>{node}</Suspense>
}

export const router = createBrowserRouter([
  {
    path: '/',
    element: withSuspense(<LandingPage />),
  },
  {
    path: '/register',
    element: withSuspense(<RegisterPage />),
  },
  {
    path: '/signin',
    element: withSuspense(<SignInPage />),
  },
  {
    path: '/tourist/signup',
    element: withSuspense(<TouristSignUpPage />),
  },
  {
    path: '/tourist/signin',
    element: withSuspense(<TouristSignInPage />),
  },
  {
    path: '/tourist/dashboard',
    element: (
      <ProtectedRoute allowedRole="tourist">
        {withSuspense(<TouristDashboardShell />)}
      </ProtectedRoute>
    ),
    children: [
      {
        index: true,
        element: withSuspense(<TouristOverviewPage />, true),
      },
      {
        path: 'doctors',
        element: withSuspense(<TouristDoctorsPage />, true),
      },
      {
        path: 'profile',
        element: withSuspense(<TouristProfilePage />, true),
      },
    ],
  },
  {
    path: '/dashboard',
    element: (
      <ProtectedRoute allowedRole="clinic">
        {withSuspense(<DashboardShell />)}
      </ProtectedRoute>
    ),
    children: [
      {
        index: true,
        element: withSuspense(<DashboardOverviewPage />, true),
      },
      {
        path: 'doctors',
        element: withSuspense(<DashboardDoctorsPage />, true),
      },
      {
        path: 'profile',
        element: withSuspense(<DashboardProfilePage />, true),
      },
    ],
  },
  {
    path: '*',
    element: <Navigate to="/" replace />,
  },
])
