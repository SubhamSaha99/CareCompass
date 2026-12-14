import { useState, type FormEvent } from 'react'
import {
  AlertCircle,
  ArrowLeft,
  Building2,
  CheckCircle2,
  Compass,
  Eye,
  EyeOff,
  Loader2,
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { CLINIC_TYPE_OPTIONS } from '@/constants/regions'
import { useAuth } from '@/features/auth/AuthContext'
import { ApiError } from '@/services/apiClient'
import { registerClinic } from '@/services/authApi'

export function RegisterPage() {
  const { isAuthenticated } = useAuth()
  const navigate = useNavigate()

  const [clinicName, setClinicName] = useState('')
  const [clinicType, setClinicType] = useState('1')
  const [mobile, setMobile] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)

  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)

    const trimmedName = clinicName.trim()
    const trimmedMobile = mobile.trim()
    const trimmedEmail = email.trim()

    if (trimmedName.length < 2 || trimmedName.length > 120) {
      setError('Clinic name must be between 2 and 120 characters.')
      return
    }
    if (trimmedMobile.length < 7 || trimmedMobile.length > 20) {
      setError('Contact mobile number must be between 7 and 20 characters.')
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
      await registerClinic({
        clinic_name: trimmedName,
        mobile: trimmedMobile,
        email: trimmedEmail,
        type: Number.parseInt(clinicType, 10) || 1,
        password,
      })

      const params = new URLSearchParams({
        registered: '1',
        email: trimmedEmail,
      })
      navigate(`/signin?${params.toString()}`, { replace: true })
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message)
      } else {
        setError('Could not complete clinic registration. Please try again.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-background flex flex-col lg:grid lg:grid-cols-12">
      {/* Left branding panel */}
      <div className="hidden lg:flex lg:col-span-5 flex-col justify-between bg-gradient-to-br from-teal-950 via-teal-900 to-slate-900 p-10 text-white">
        <div className="space-y-8">
          <Link to="/" className="inline-flex items-center gap-2.5">
            <div className="flex size-9 items-center justify-center rounded-lg bg-white/15 text-white">
              <Compass className="size-5" />
            </div>
            <span className="font-heading text-xl font-bold">CareCompass</span>
          </Link>

          <div className="space-y-4 pt-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-medium">
              <Building2 className="size-3.5 text-emerald-300" />
              Healthcare Provider Onboarding
            </div>
            <h1 className="font-heading text-3xl font-bold leading-tight">
              Connect Your Clinic With Travelers Who Need Trusted Care
            </h1>
            <p className="text-sm text-teal-100/85 leading-relaxed">
              International visitors and domestic tourists rely on CareCompass
              to find verified providers with transparent consultation costs
              and English-speaking medical staff.
            </p>
          </div>

          <ul className="space-y-3 text-sm text-teal-50/90 pt-2">
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="size-4 text-emerald-300 shrink-0 mt-0.5" />
              <span>
                Create your clinic account and manage your full medical roster
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="size-4 text-emerald-300 shrink-0 mt-0.5" />
              <span>
                Publish upfront consultation fees, specialties &amp; spoken
                languages
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="size-4 text-emerald-300 shrink-0 mt-0.5" />
              <span>
                Appear in live tourist searches by city, state &amp; pincode
              </span>
            </li>
          </ul>
        </div>

        <p className="text-xs text-teal-200/70">
          CareCompass Provider Network • Transparent &amp; Multilingual Care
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
                Register Your Clinic
              </CardTitle>
              <CardDescription>
                Set up your provider account to access the clinic dashboard and
                list doctors.
              </CardDescription>
            </CardHeader>

            <CardContent className="px-6">
              <form onSubmit={handleSubmit} className="space-y-4">
                {error && (
                  <Alert variant="destructive">
                    <AlertCircle className="size-4 shrink-0 mt-0.5" />
                    <div>
                      <AlertTitle>Registration Failed</AlertTitle>
                      <AlertDescription>{error}</AlertDescription>
                    </div>
                  </Alert>
                )}

                <div className="space-y-1.5">
                  <Label htmlFor="clinic_name">Clinic or Hospital Name</Label>
                  <Input
                    id="clinic_name"
                    placeholder="e.g., Harborview Travel Clinic"
                    value={clinicName}
                    onChange={(e) => setClinicName(e.target.value)}
                    required
                    minLength={2}
                    maxLength={120}
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label>Facility Type</Label>
                    <Select value={clinicType} onValueChange={setClinicType}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select type" />
                      </SelectTrigger>
                      <SelectContent>
                        {CLINIC_TYPE_OPTIONS.map((option) => (
                          <SelectItem
                            key={option.value}
                            value={String(option.value)}
                          >
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="mobile">Clinic Contact Number</Label>
                    <Input
                      id="mobile"
                      type="tel"
                      placeholder="+91 9876543210"
                      value={mobile}
                      onChange={(e) => setMobile(e.target.value)}
                      required
                      minLength={7}
                      maxLength={20}
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="email">Official Clinic Email</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="admin@harborviewclinic.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    autoComplete="email"
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="password">Password</Label>
                    <div className="relative">
                      <Input
                        id="password"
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
                    <Label htmlFor="confirm_password">Confirm Password</Label>
                    <Input
                      id="confirm_password"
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
                  Create Clinic Account
                </Button>
              </form>

              <p className="mt-6 text-center text-sm text-muted-foreground">
                Already registered your clinic?{' '}
                <Link
                  to="/signin"
                  className="font-semibold text-primary hover:underline"
                >
                  Sign in to dashboard
                </Link>
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
