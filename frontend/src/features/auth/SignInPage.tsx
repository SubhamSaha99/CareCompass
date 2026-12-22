import { useState, type FormEvent } from 'react'
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Compass,
  Eye,
  EyeOff,
  Loader2,
  ShieldCheck,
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
import { loginClinic } from '@/services/authApi'

interface LocationState {
  from?: { pathname?: string }
}

export function SignInPage() {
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
    state?.from?.pathname && state.from.pathname.startsWith('/dashboard')
      ? state.from.pathname
      : '/dashboard'

  if (isAuthenticated) {
    return <Navigate to={getDashboardPathForRole(role)} replace />
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    setSubmitting(true)

    try {
      const result = await loginClinic({
        email: email.trim(),
        password,
      })
      setSession(result, 'clinic')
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
              <ShieldCheck className="size-3.5" />
              Provider Portal
            </div>
            <CardTitle className="font-heading text-2xl">
              Clinic Sign In
            </CardTitle>
            <CardDescription>
              Sign in with your clinic administrator credentials to manage
              doctors, transparent fees, and clinic details.
            </CardDescription>
          </CardHeader>

          <CardContent className="px-6 space-y-4">
            {justRegistered && (
              <Alert variant="success">
                <CheckCircle2 className="size-4 shrink-0 mt-0.5" />
                <div>
                  <AlertTitle>Clinic account created</AlertTitle>
                  <AlertDescription>
                    Sign in below to configure your clinic profile and add your
                    first doctor.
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
                <Label htmlFor="signin_email">Clinic Email</Label>
                <Input
                  id="signin_email"
                  type="email"
                  placeholder="admin@clinic.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  autoComplete="email"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="signin_password">Password</Label>
                <div className="relative">
                  <Input
                    id="signin_password"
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
                New clinic on CareCompass?{' '}
                <Link
                  to="/register"
                  className="font-semibold text-primary hover:underline"
                >
                  Register your clinic
                </Link>
              </p>
              <p className="text-xs">
                Traveling and need medical care?{' '}
                <Link
                  to="/tourist/signin"
                  className="font-medium text-primary hover:underline"
                >
                  Sign in as a tourist
                </Link>
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
