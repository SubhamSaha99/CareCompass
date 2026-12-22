import { useState, type FormEvent } from 'react'
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Compass,
  Eye,
  EyeOff,
  Loader2,
  Plane,
} from 'lucide-react'
import {
  Link,
  Navigate,
  useLocation,
  useNavigate,
  useSearchParams,
} from 'react-router-dom'

import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { getDashboardPathForRole, useAuth } from '@/features/auth/AuthContext'
import { ApiError } from '@/services/apiClient'
import { loginTourist } from '@/services/authApi'

interface LocationState {
  from?: { pathname?: string }
}

export function TouristSignInPage() {
  const { isAuthenticated, role, setSession } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [searchParams] = useSearchParams()

  const justRegistered = searchParams.get('registered') === '1'
  const prefilledEmail = searchParams.get('email') || ''

  const [email, setEmail] = useState(prefilledEmail)
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const state = location.state as LocationState | null
  const redirectTarget =
    state?.from?.pathname &&
    state.from.pathname.startsWith('/tourist/dashboard')
      ? state.from.pathname
      : '/tourist/dashboard'

  if (isAuthenticated) {
    return <Navigate to={getDashboardPathForRole(role)} replace />
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    setSubmitting(true)

    try {
      const result = await loginTourist({
        email: email.trim(),
        password,
      })
      setSession(result, 'tourist')
      navigate(redirectTarget, { replace: true })
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message)
      } else {
        setError('Unable to sign in right now. Please try again.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-background flex flex-col justify-center px-4 py-12 sm:px-6">
      <div className="mx-auto w-full max-w-md space-y-6">
        <div className="flex items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="size-4" />
            Back to CareCompass
          </Link>

          <Link to="/" className="inline-flex items-center gap-2">
            <div className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <Compass className="size-4" />
            </div>
            <span className="font-heading text-base font-bold">
              CareCompass
            </span>
          </Link>
        </div>

        <Card className="py-6 shadow-sm">
          <CardHeader className="px-6">
            <div className="inline-flex w-fit items-center gap-1.5 rounded-full bg-secondary px-2.5 py-1 text-xs font-medium text-secondary-foreground mb-1">
              <Plane className="size-3.5" />
              Traveler Portal
            </div>
            <CardTitle className="font-heading text-2xl">
              Traveler Sign In
            </CardTitle>
            <CardDescription>
              Sign in to access your CareCompass traveler profile, find
              verified doctors, and reach 24/7 medical helplines.
            </CardDescription>
          </CardHeader>

          <CardContent className="px-6 space-y-4">
            {justRegistered && (
              <Alert variant="success">
                <CheckCircle2 className="size-4 shrink-0 mt-0.5" />
                <div>
                  <AlertTitle>Account created</AlertTitle>
                  <AlertDescription>
                    Sign in below to complete your traveler profile and search
                    nearby doctors.
                  </AlertDescription>
                </div>
              </Alert>
            )}

            {error && (
              <Alert variant="destructive">
                <AlertCircle className="size-4 shrink-0 mt-0.5" />
                <div>
                  <AlertTitle>Sign In Failed</AlertTitle>
                  <AlertDescription>{error}</AlertDescription>
                </div>
              </Alert>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="tourist_signin_email">Email Address</Label>
                <Input
                  id="tourist_signin_email"
                  type="email"
                  placeholder="alex@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  autoComplete="email"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="tourist_signin_password">Password</Label>
                <div className="relative">
                  <Input
                    id="tourist_signin_password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    autoComplete="current-password"
                    className="pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? (
                      <EyeOff className="size-4" />
                    ) : (
                      <Eye className="size-4" />
                    )}
                  </button>
                </div>
              </div>

              <Button
                type="submit"
                size="lg"
                className="w-full"
                disabled={submitting}
              >
                {submitting && <Loader2 className="size-4 animate-spin" />}
                Sign In to Dashboard
              </Button>
            </form>

            <div className="space-y-2 pt-2 text-center text-sm text-muted-foreground">
              <p>
                New to CareCompass?{' '}
                <Link
                  to="/tourist/signup"
                  className="font-semibold text-primary hover:underline"
                >
                  Create traveler account
                </Link>
              </p>
              <p className="text-xs">
                Clinic administrator?{' '}
                <Link
                  to="/signin"
                  className="font-medium text-primary hover:underline"
                >
                  Sign in to Clinic Portal
                </Link>
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
