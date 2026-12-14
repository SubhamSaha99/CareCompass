import { useCallback, useEffect, useState, type FormEvent } from 'react'
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  RotateCcw,
  Search,
} from 'lucide-react'

import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { COMMON_SPECIALTIES, getStateLabel } from '@/constants/regions'
import { AddDoctorDialog } from '@/features/dashboard/AddDoctorDialog'
import { useDashboardClinic } from '@/features/dashboard/DashboardShell'
import { formatConsultationFee, isEnglishSpeaker } from '@/lib/utils'
import { ApiError } from '@/services/apiClient'
import { listClinicDoctors } from '@/services/doctorApi'
import type { Doctor } from '@/types/doctor'

const PAGE_SIZE = 12

export function DashboardDoctorsPage() {
  const { clinic } = useDashboardClinic()

  const [search, setSearch] = useState('')
  const [specialty, setSpecialty] = useState('all')
  const [doctors, setDoctors] = useState<Doctor[]>([])
  const [nextLastIndex, setNextLastIndex] = useState(0)
  const [hasMore, setHasMore] = useState(false)
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [successNotice, setSuccessNotice] = useState<string | null>(null)

  const fetchDoctors = useCallback(
    async (opts: {
      append: boolean
      lastIndex: number
      searchTerm: string
      specialtyFilter: string
    }) => {
      if (!clinic?.id) return
      if (opts.append) {
        setLoadingMore(true)
      } else {
        setLoading(true)
      }
      setError(null)

      try {
        const res = await listClinicDoctors(clinic.id, {
          last_index: opts.lastIndex,
          limit: PAGE_SIZE,
          search: opts.searchTerm.trim() || undefined,
          specialties:
            opts.specialtyFilter !== 'all' ? [opts.specialtyFilter] : undefined,
        })
        const incoming = res?.doctors ?? []
        setDoctors((prev) => (opts.append ? [...prev, ...incoming] : incoming))
        setNextLastIndex(res?.next_last_index ?? 0)
        setHasMore(Boolean(res?.has_more))
      } catch (err) {
        setError(
          err instanceof ApiError
            ? err.message
            : 'Unable to load clinic doctors.',
        )
      } finally {
        setLoading(false)
        setLoadingMore(false)
      }
    },
    [clinic?.id],
  )

  useEffect(() => {
    void fetchDoctors({
      append: false,
      lastIndex: 0,
      searchTerm: '',
      specialtyFilter: 'all',
    })
  }, [fetchDoctors])

  const handleFilterSubmit = (e: FormEvent) => {
    e.preventDefault()
    void fetchDoctors({
      append: false,
      lastIndex: 0,
      searchTerm: search,
      specialtyFilter: specialty,
    })
  }

  const handleReset = () => {
    setSearch('')
    setSpecialty('all')
    void fetchDoctors({
      append: false,
      lastIndex: 0,
      searchTerm: '',
      specialtyFilter: 'all',
    })
  }

  const handleDoctorAdded = (doctor: Doctor) => {
    setSuccessNotice(
      `${doctor.full_name} was added and is now live in the public CareCompass directory.`,
    )
    setDoctors((prev) => [doctor, ...prev])
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-heading text-2xl font-bold tracking-tight text-foreground">
            Doctors Roster
          </h2>
          <p className="text-sm text-muted-foreground">
            Manage doctors practicing at {clinic?.name || 'your clinic'} with
            upfront consultation fees and language listings.
          </p>
        </div>

        <AddDoctorDialog clinic={clinic} onDoctorAdded={handleDoctorAdded} />
      </div>

      {successNotice && (
        <Alert variant="success">
          <CheckCircle2 className="size-4 shrink-0 mt-0.5" />
          <div>
            <AlertTitle>Doctor Published</AlertTitle>
            <AlertDescription>{successNotice}</AlertDescription>
          </div>
        </Alert>
      )}

      {error && (
        <Alert variant="destructive">
          <AlertCircle className="size-4 shrink-0 mt-0.5" />
          <div>
            <AlertTitle>Error Loading Roster</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </div>
        </Alert>
      )}

      <form
        onSubmit={handleFilterSubmit}
        className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4 sm:flex-row sm:items-center"
      >
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <Input
            placeholder="Filter by doctor name or city..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>

        <div className="w-full sm:w-56">
          <Select value={specialty} onValueChange={setSpecialty}>
            <SelectTrigger>
              <SelectValue placeholder="All Specialties" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Specialties</SelectItem>
              {COMMON_SPECIALTIES.map((spec) => (
                <SelectItem key={spec} value={spec}>
                  {spec}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex gap-2">
          <Button type="submit" disabled={loading}>
            Apply
          </Button>
          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={handleReset}
            title="Reset filters"
          >
            <RotateCcw className="size-4" />
          </Button>
        </div>
      </form>

      {loading ? (
        <div className="grid gap-4 md:grid-cols-2">
          {Array.from({ length: 4 }).map((_, idx) => (
            <Skeleton key={idx} className="h-44 rounded-xl" />
          ))}
        </div>
      ) : doctors.length === 0 ? (
        <Card className="py-12">
          <CardContent className="text-center space-y-3">
            <p className="font-heading text-lg font-semibold">
              No doctors found in this clinic
            </p>
            <p className="mx-auto max-w-md text-sm text-muted-foreground">
              Click &ldquo;Add Doctor&rdquo; above to list your first
              practitioner with verified qualifications, spoken languages, and
              consultation fee.
            </p>
          </CardContent>
        </Card>
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-2">
            {doctors.map((doctor) => (
              <Card key={doctor.id} className="py-5">
                <CardContent className="px-5 space-y-3.5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-heading text-base font-bold text-foreground">
                          {doctor.full_name}
                        </h3>
                        {isEnglishSpeaker(doctor.languages) && (
                          <Badge variant="success" className="text-[11px]">
                            English-Speaking
                          </Badge>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {doctor.qualifications.join(' • ')}
                      </p>
                    </div>

                    <Badge variant="secondary" className="font-mono text-sm">
                      {formatConsultationFee(doctor.consultation_fee)}
                    </Badge>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {doctor.specialties.map((spec) => (
                      <Badge key={spec} variant="secondary" className="text-xs">
                        {spec}
                      </Badge>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/70 pt-3 text-xs text-muted-foreground">
                    <span>
                      Languages:{' '}
                      <strong className="font-medium text-foreground">
                        {doctor.languages.join(', ')}
                      </strong>
                    </span>
                    <span>
                      {doctor.city}, {getStateLabel(doctor.state)} (
                      <span className="font-mono">{doctor.pincode}</span>)
                    </span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {hasMore && (
            <div className="flex justify-center pt-2">
              <Button
                type="button"
                variant="outline"
                disabled={loadingMore}
                onClick={() =>
                  void fetchDoctors({
                    append: true,
                    lastIndex: nextLastIndex,
                    searchTerm: search,
                    specialtyFilter: specialty,
                  })
                }
              >
                {loadingMore && <Loader2 className="size-4 animate-spin" />}
                Load More Doctors
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  )
}
