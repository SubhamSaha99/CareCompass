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
import { Link, Navigate, useNavigate } from 'react-router-dom'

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
import { registerTourist } from '@/services/authApi'

export function TouristSignUpPage() {
  const { isAuthenticated, role } = useAuth()
  const navigate = useNavigate()

  const [fullName, setFullName] = useState('')
  const [mobile, setMobile] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)

  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  if (isAuthenticated) {
    return <Navigate to={getDashboardPathForRole(role)} replace />
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)

    const trimmedName = fullName.trim()
    const trimmedMobile = mobile.trim()
    const trimmedEmail = email.trim()

    if (trimmedName.length < 2 || trimmedName.length > 120) {
      setError('Full name must be between 2 and 120 characters.')
      return
    }
    if (trimmedMobile.length < 7 || trimmedMobile.length > 20) {
      setError('Mobile number must be between 7 and 20 characters.')
      return
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters long.')
      return
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    setSubmitting(true)
    try {
      await registerTourist({
        full_name: trimmedName,
        mobile: trimmedMobile,
        email: trimmedEmail,
        password,
      })

      const params = new URLSearchParams({
        registered: '1',
        email: trimmedEmail,
      })
      navigate(`/tourist/signin?${params.toString()}`, { replace: true })
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message)
      } else {
        setError('Could not create your traveler account. Please try again.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-background flex flex-col lg:grid lg:grid-cols-12">
      {/* Left branding panel */}
      <div className="hidden lg:flex lg:col-span-5 flex-col justify-between bg-linear-to-br from-teal-950 via-teal-900 to-slate-900 p-10 text-white">
        <div className="space-y-8">
          <Link to="/" className="inline-flex items-center gap-2.5">
            <div className="flex size-9 items-center justify-center rounded-lg bg-white/15 text-white">
              <Compass className="size-5" />
            </div>
            <span className="font-heading text-xl font-bold">CareCompass</span>
          </Link>

          <div className="space-y-4 pt-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-medium">
              <Plane className="size-3.5 text-emerald-300" />
              Traveler Health Account
            </div>
            <h1 className="font-heading text-3xl font-bold leading-tight">
              Navigate Healthcare Confidently Wherever You Travel
            </h1>
            <p className="text-sm text-teal-100/85 leading-relaxed">
              Create a free CareCompass traveler account to keep your contact
              details ready, search verified English-speaking doctors with
              upfront fees, and access 24/7 medical helplines.
            </p>
          </div>

          <ul className="space-y-3 text-sm text-teal-50/90 pt-2">
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="size-4 text-emerald-300 shrink-0 mt-0.5" />
              <span>
                Save your contact phone &amp; local stay address for faster care
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="size-4 text-emerald-300 shrink-0 mt-0.5" />
              <span>
                Browse transparent consultation fees &amp; English-speaking
                doctors
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="size-4 text-emerald-300 shrink-0 mt-0.5" />
              <span>
                One-tap access to 24/7 multilingual tourist assistance helplines
              </span>
            </li>
          </ul>
        </div>

        <p className="text-xs text-teal-200/70">
          CareCompass Traveler Network • Trusted Care Across Borders &amp; States
        </p>
      </div>

      {/* Right registration form */}
      <div className="flex-1 lg:col-span-7 flex flex-col justify-center px-4 py-10 sm:px-8 lg:px-14">
        <div className="mx-auto w-full max-w-lg space-y-6">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="size-4" />
            Back to CareCompass
          </Link>

          <Card className="py-6 shadow-sm">
            <CardHeader className="px-6">
              <CardTitle className="font-heading text-2xl">
                Create Traveler Account
              </CardTitle>
              <CardDescription>
                Sign up to manage your traveler profile and find trusted doctors
                with transparent pricing.
              </CardDescription>
            </CardHeader>

            <CardContent className="px-6">
              <form onSubmit={handleSubmit} className="space-y-4">
                {error && (
                  <Alert variant="destructive">
                    <AlertCircle className="size-4 shrink-0 mt-0.5" />
                    <div>
                      <AlertTitle>Sign Up Failed</AlertTitle>
                      <AlertDescription>{error}</AlertDescription>
                    </div>
                  </Alert>
                )}

                <div className="space-y-1.5">
                  <Label htmlFor="tourist_full_name">Full Name</Label>
                  <Input
                    id="tourist_full_name"
                    placeholder="e.g., Alex Morgan"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    required
                    minLength={2}
                    maxLength={120}
                    autoComplete="name"
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="tourist_mobile">Mobile Number</Label>
                    <Input
                      id="tourist_mobile"
                      type="tel"
                      placeholder="+91 9876543210"
                      value={mobile}
                      onChange={(e) => setMobile(e.target.value)}
                      required
                      minLength={7}
                      maxLength={20}
                      autoComplete="tel"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="tourist_email">Email Address</Label>
                    <Input
                      id="tourist_email"
                      type="email"
                      placeholder="alex@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      autoComplete="email"
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="tourist_password">Password</Label>
                    <div className="relative">
                      <Input
                        id="tourist_password"
                        type={showPassword ? 'text' : 'password'}
                        placeholder="Min 8 characters"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        minLength={8}
                        autoComplete="new-password"
                        className="pr-10"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
                        aria-label={
                          showPassword ? 'Hide password' : 'Show password'
                        }
                      >
                        {showPassword ? (
                          <EyeOff className="size-4" />
                        ) : (
                          <Eye className="size-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="tourist_confirm_password">
                      Confirm Password
                    </Label>
                    <Input
                      id="tourist_confirm_password"
                      type={showPassword ? 'text' : 'password'}
                      placeholder="Re-enter password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      required
                      minLength={8}
                      autoComplete="new-password"
                    />
                  </div>
                </div>

                <Button
                  type="submit"
                  size="lg"
                  className="w-full mt-2"
                  disabled={submitting}
                >
                  {submitting && <Loader2 className="size-4 animate-spin" />}
                  Create Traveler Account
                </Button>
              </form>

              <div className="mt-6 space-y-2 text-center text-sm text-muted-foreground">
                <p>
                  Already have a traveler account?{' '}
                  <Link
                    to="/tourist/signin"
                    className="font-semibold text-primary hover:underline"
                  >
                    Sign in
                  </Link>
                </p>
                <p className="text-xs">
                  Managing a clinic or hospital?{' '}
                  <Link
                    to="/register"
                    className="font-medium text-primary hover:underline"
                  >
                    Register your clinic
                  </Link>
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
