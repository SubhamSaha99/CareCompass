import { useEffect, useMemo, useState } from 'react'
import {
  AlertCircle,
  ArrowRight,
  Building2,
  CheckCircle2,
  Circle,
  Languages,
  MapPin,
  Receipt,
  Stethoscope,
} from 'lucide-react'
import { Link } from 'react-router-dom'

import { ClinicVerificationBadge } from '@/components/common/StatusBadge'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { getStateLabel } from '@/constants/regions'
import { useDashboardClinic } from '@/features/dashboard/DashboardShell'
import { formatConsultationFee, formatShortDate } from '@/lib/utils'
import { ApiError } from '@/services/apiClient'
import { listClinicDoctors } from '@/services/doctorApi'
import type { Doctor } from '@/types/doctor'

export function DashboardOverviewPage() {
  const { clinic } = useDashboardClinic()
  const [doctors, setDoctors] = useState<Doctor[]>([])
  const [hasMoreDoctors, setHasMoreDoctors] = useState(false)
  const [loadingDoctors, setLoadingDoctors] = useState(true)
  const [doctorsError, setDoctorsError] = useState<string | null>(null)

  useEffect(() => {
    if (!clinic?.id) return
    let active = true
    setLoadingDoctors(true)
    setDoctorsError(null)

    listClinicDoctors(clinic.id, { last_index: 0, limit: 50 })
      .then((res) => {
        if (!active) return
        setDoctors(res?.doctors ?? [])
        setHasMoreDoctors(Boolean(res?.has_more))
      })
      .catch((err) => {
        if (!active) return
        setDoctorsError(
          err instanceof ApiError
            ? err.message
            : 'Unable to fetch clinic doctors.',
        )
      })
      .finally(() => {
        if (active) setLoadingDoctors(false)
      })

    return () => {
      active = false
    }
  }, [clinic?.id])

  const metrics = useMemo(() => {
    const languageSet = new Set<string>()
    let minFee: number | null = null
    let maxFee: number | null = null

    for (const doc of doctors) {
      for (const lang of doc.languages ?? []) {
        languageSet.add(lang.trim())
      }
      if (minFee === null || doc.consultation_fee < minFee) {
        minFee = doc.consultation_fee
      }
      if (maxFee === null || doc.consultation_fee > maxFee) {
        maxFee = doc.consultation_fee
      }
    }

    const feeRange =
      minFee === null || maxFee === null
        ? '—'
        : minFee === maxFee
          ? formatConsultationFee(minFee)
          : `${formatConsultationFee(minFee)} – ${formatConsultationFee(maxFee)}`

    return {
      doctorCountLabel: hasMoreDoctors
        ? `${doctors.length}+`
        : String(doctors.length),
      uniqueLanguages: Array.from(languageSet),
      feeRange,
    }
  }, [doctors, hasMoreDoctors])

  const checklist = useMemo(() => {
    const hasAddress = Boolean(
      clinic?.address?.street &&
        clinic?.address?.city &&
        clinic?.address?.postal_code,
    )
    const hasLocation = Boolean(clinic?.location?.coordinates?.length === 2)
    const hasServices = Boolean((clinic?.services?.length ?? 0) > 0)
    const hasDoctors = doctors.length > 0

    return [
      {
        label: 'Clinic account & contact registered',
        done: true,
        to: '/dashboard/profile',
      },
      {
        label: 'Complete street address, state & postal code',
        done: hasAddress,
        to: '/dashboard/profile',
      },
      {
        label: 'Add GPS coordinates for traveler map lookup',
        done: hasLocation,
        to: '/dashboard/profile',
      },
      {
        label: 'List tourist-friendly services',
        done: hasServices,
        to: '/dashboard/profile',
      },
      {
        label: 'Publish at least one doctor with fees & languages',
        done: hasDoctors,
        to: '/dashboard/doctors',
      },
    ]
  }, [clinic, doctors.length])

  const completedSteps = checklist.filter((item) => item.done).length

  return (
    <div className="space-y-6">
      {/* Top welcome banner */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="font-heading text-2xl font-bold tracking-tight text-foreground">
              Provider Overview
            </h2>
            <ClinicVerificationBadge status={clinic?.verification_status} />
          </div>
          <p className="text-sm text-muted-foreground">
            Keep your clinic profile and doctors up to date so travelers can
            find accurate fees and spoken languages.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Button variant="outline" asChild>
            <Link to="/dashboard/profile">Edit Clinic Profile</Link>
          </Button>
          <Button asChild>
            <Link to="/dashboard/doctors">
              Manage Doctors
              <ArrowRight className="size-4" />
            </Link>
          </Button>
        </div>
      </div>

      {doctorsError && (
        <Alert variant="destructive">
          <AlertCircle className="size-4 shrink-0 mt-0.5" />
          <div>
            <AlertTitle>Could not load doctor summary</AlertTitle>
            <AlertDescription>{doctorsError}</AlertDescription>
          </div>
        </Alert>
      )}

      {/* KPI cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="py-5">
          <CardContent className="px-5 flex items-start justify-between">
            <div className="space-y-1">
              <p className="text-xs font-medium text-muted-foreground">
                Active Doctors
              </p>
              {loadingDoctors ? (
                <Skeleton className="h-8 w-16" />
              ) : (
                <p className="font-heading text-2xl font-bold text-foreground">
                  {metrics.doctorCountLabel}
                </p>
              )}
              <p className="text-xs text-muted-foreground">
                Visible in public search
              </p>
            </div>
            <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Stethoscope className="size-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="py-5">
          <CardContent className="px-5 flex items-start justify-between">
            <div className="space-y-1">
              <p className="text-xs font-medium text-muted-foreground">
                Languages Covered
              </p>
              {loadingDoctors ? (
                <Skeleton className="h-8 w-16" />
              ) : (
                <p className="font-heading text-2xl font-bold text-foreground">
                  {metrics.uniqueLanguages.length}
                </p>
              )}
              <p className="text-xs text-muted-foreground line-clamp-1">
                {metrics.uniqueLanguages.slice(0, 3).join(', ') || 'None added'}
              </p>
            </div>
            <div className="flex size-10 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
              <Languages className="size-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="py-5">
          <CardContent className="px-5 flex items-start justify-between">
            <div className="space-y-1">
              <p className="text-xs font-medium text-muted-foreground">
                Consultation Fee Range
              </p>
              {loadingDoctors ? (
                <Skeleton className="h-8 w-24" />
              ) : (
                <p className="font-mono text-lg font-bold text-foreground">
                  {metrics.feeRange}
                </p>
              )}
              <p className="text-xs text-muted-foreground">
                Upfront tourist transparency
              </p>
            </div>
            <div className="flex size-10 items-center justify-center rounded-lg bg-teal-50 text-teal-700">
              <Receipt className="size-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="py-5">
          <CardContent className="px-5 flex items-start justify-between">
            <div className="space-y-1">
              <p className="text-xs font-medium text-muted-foreground">
                Readiness Score
              </p>
              <p className="font-heading text-2xl font-bold text-foreground">
                {completedSteps}/{checklist.length}
              </p>
              <p className="text-xs text-muted-foreground">
                Onboarding steps done
              </p>
            </div>
            <div className="flex size-10 items-center justify-center rounded-lg bg-amber-50 text-amber-700">
              <Building2 className="size-5" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Onboarding Checklist + Clinic Snapshot */}
      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-6 py-6">
          <CardHeader className="px-6">
            <CardTitle>Tourist Readiness Checklist</CardTitle>
            <CardDescription>
              Complete these items so international and domestic travelers can
              locate and trust your facility.
            </CardDescription>
          </CardHeader>
          <CardContent className="px-6 space-y-2.5">
            {checklist.map((item) => (
              <Link
                key={item.label}
                to={item.to}
                className="flex items-center justify-between gap-3 rounded-lg border border-border/80 bg-background px-3.5 py-2.5 text-sm transition-colors hover:border-primary/40 hover:bg-muted/40"
              >
                <div className="flex items-center gap-2.5">
                  {item.done ? (
                    <CheckCircle2 className="size-4 text-emerald-600 shrink-0" />
                  ) : (
                    <Circle className="size-4 text-muted-foreground shrink-0" />
                  )}
                  <span
                    className={
                      item.done
                        ? 'text-muted-foreground line-through'
                        : 'font-medium text-foreground'
                    }
                  >
                    {item.label}
                  </span>
                </div>
                {!item.done && (
                  <span className="text-xs font-semibold text-primary shrink-0">
                    Complete
                  </span>
                )}
              </Link>
            ))}
          </CardContent>
        </Card>

        <Card className="lg:col-span-6 py-6">
          <CardHeader className="px-6">
            <CardTitle>Clinic Profile Summary</CardTitle>
            <CardDescription>
              Registered {formatShortDate(clinic?.created_at)} • Last updated{' '}
              {formatShortDate(clinic?.updated_at)}
            </CardDescription>
          </CardHeader>
          <CardContent className="px-6 space-y-4 text-sm">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-lg bg-muted/40 p-3">
                <p className="text-xs text-muted-foreground">Contact Phone</p>
                <p className="font-medium text-foreground mt-0.5">
                  {clinic?.contact_number || 'Not provided'}
                </p>
              </div>
              <div className="rounded-lg bg-muted/40 p-3">
                <p className="text-xs text-muted-foreground">Contact Email</p>
                <p className="font-medium text-foreground mt-0.5 truncate">
                  {clinic?.contact_email || 'Not provided'}
                </p>
              </div>
            </div>

            <div className="rounded-lg bg-muted/40 p-3 space-y-1">
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <MapPin className="size-3.5 text-primary" />
                <span>Clinic Address</span>
              </div>
              {clinic?.address?.street ? (
                <p className="font-medium text-foreground">
                  {clinic.address.street}, {clinic.address.city},{' '}
                  {getStateLabel(clinic.address.state)},{' '}
                  {clinic.address.country} —{' '}
                  <span className="font-mono">{clinic.address.postal_code}</span>
                </p>
              ) : (
                <p className="text-muted-foreground italic">
                  Address not configured yet. Add it in Clinic Profile.
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <p className="text-xs text-muted-foreground">Tourist Services</p>
              {clinic?.services && clinic.services.length > 0 ? (
                <div className="flex flex-wrap gap-1.5">
                  {clinic.services.map((service) => (
                    <Badge key={service} variant="secondary">
                      {service}
                    </Badge>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-muted-foreground italic">
                  No services listed yet.
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent doctors */}
      <Card className="py-6">
        <CardHeader className="px-6 flex flex-row items-center justify-between gap-4">
          <div>
            <CardTitle>Published Doctors</CardTitle>
            <CardDescription>
              Recently added practitioners visible to travelers on CareCompass.
            </CardDescription>
          </div>
          <Button variant="outline" size="sm" asChild>
            <Link to="/dashboard/doctors">View All</Link>
          </Button>
        </CardHeader>
        <CardContent className="px-6">
          {loadingDoctors ? (
            <div className="space-y-3">
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
            </div>
          ) : doctors.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border py-8 px-4 text-center space-y-2.5">
              <p className="font-medium text-foreground">
                No doctors added yet
              </p>
              <p className="text-sm text-muted-foreground">
                Add your first doctor with clear consultation fees and spoken
                languages to appear in tourist searches.
              </p>
              <Button size="sm" asChild>
                <Link to="/dashboard/doctors">Add Your First Doctor</Link>
              </Button>
            </div>
          ) : (
            <div className="divide-y divide-border">
              {doctors.slice(0, 5).map((doc) => (
                <div
                  key={doc.id}
                  className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <p className="font-semibold text-foreground">
                      {doc.full_name}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {doc.specialties.join(', ')} • Languages:{' '}
                      {doc.languages.join(', ')}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-muted-foreground">
                      {doc.city}
                    </span>
                    <Badge variant="secondary" className="font-mono">
                      {formatConsultationFee(doc.consultation_fee)}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
