import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import {
  AlertCircle,
  Loader2,
  MapPin,
  RotateCcw,
  Search,
} from 'lucide-react'

import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import {
  COMMON_SPECIALTIES,
  STATE_OPTIONS,
  getStateLabel,
} from '@/constants/regions'
import { DoctorCard } from '@/features/landing/DoctorCard'
import { useTouristProfile } from '@/features/tourist/TouristDashboardShell'
import { isEnglishSpeaker } from '@/lib/utils'
import { ApiError } from '@/services/apiClient'
import { searchDoctors } from '@/services/doctorApi'
import type { Doctor } from '@/types/doctor'

const PAGE_LIMIT = 9

export function TouristDoctorsPage() {
  const { tourist } = useTouristProfile()

  const [searchTerm, setSearchTerm] = useState('')
  const [selectedState, setSelectedState] = useState<string>('all')
  const [selectedSpecialty, setSelectedSpecialty] = useState<string>('all')
  const [pincodeInput, setPincodeInput] = useState('')
  const [englishOnly, setEnglishOnly] = useState(false)

  const [doctors, setDoctors] = useState<Doctor[]>([])
  const [nextLastIndex, setNextLastIndex] = useState(0)
  const [hasMore, setHasMore] = useState(false)
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const latestRequestId = useRef(0)

  const savedState = tourist?.address?.state ?? 0

  const runSearch = useCallback(
    async (opts: {
      append: boolean
      lastIndex: number
      search: string
      state: string
      specialty: string
      pincode: string
    }) => {
      const requestId = ++latestRequestId.current
      if (opts.append) {
        setLoadingMore(true)
      } else {
        setLoading(true)
      }
      setError(null)

      const parsedState =
        opts.state !== 'all' ? Number.parseInt(opts.state, 10) : undefined
      const parsedPincode = opts.pincode.trim()
        ? Number.parseInt(opts.pincode.trim(), 10)
        : undefined

      try {
        const result = await searchDoctors({
          last_index: opts.lastIndex,
          limit: PAGE_LIMIT,
          search: opts.search.trim() || undefined,
          state:
            parsedState && !Number.isNaN(parsedState) ? parsedState : undefined,
          specialties:
            opts.specialty !== 'all' ? [opts.specialty] : undefined,
          pincode:
            parsedPincode && !Number.isNaN(parsedPincode) && parsedPincode > 0
              ? parsedPincode
              : undefined,
        })

        if (requestId !== latestRequestId.current) return
        const incoming = result?.doctors ?? []
        setDoctors((prev) => (opts.append ? [...prev, ...incoming] : incoming))
        setNextLastIndex(result?.next_last_index ?? 0)
        setHasMore(Boolean(result?.has_more))
      } catch (err) {
        if (requestId !== latestRequestId.current) return
        const message =
          err instanceof ApiError
            ? err.message
            : 'Unable to load doctors right now.'
        setError(message)
        if (!opts.append) {
          setDoctors([])
          setHasMore(false)
        }
      } finally {
        if (requestId === latestRequestId.current) {
          setLoading(false)
          setLoadingMore(false)
        }
      }
    },
    [],
  )

  useEffect(() => {
    void runSearch({
      append: false,
      lastIndex: 0,
      search: '',
      state: 'all',
      specialty: 'all',
      pincode: '',
    })
    return () => {
      latestRequestId.current += 1
    }
  }, [runSearch])

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    void runSearch({
      append: false,
      lastIndex: 0,
      search: searchTerm,
      state: selectedState,
      specialty: selectedSpecialty,
      pincode: pincodeInput,
    })
  }

  const handleReset = () => {
    setSearchTerm('')
    setSelectedState('all')
    setSelectedSpecialty('all')
    setPincodeInput('')
    setEnglishOnly(false)
    void runSearch({
      append: false,
      lastIndex: 0,
      search: '',
      state: 'all',
      specialty: 'all',
      pincode: '',
    })
  }

  const handleUseSavedState = () => {
    if (!savedState) return
    const stateStr = String(savedState)
    setSelectedState(stateStr)
    void runSearch({
      append: false,
      lastIndex: 0,
      search: searchTerm,
      state: stateStr,
      specialty: selectedSpecialty,
      pincode: pincodeInput,
    })
  }

  const visibleDoctors = useMemo(() => {
    if (!englishOnly) return doctors
    return doctors.filter((doc) => isEnglishSpeaker(doc.languages))
  }, [doctors, englishOnly])

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-heading text-2xl font-bold tracking-tight text-foreground">
            Find Verified Doctors
          </h2>
          <p className="text-sm text-muted-foreground">
            Compare upfront consultation fees, spoken languages, and specialties
            across verified clinics.
          </p>
        </div>

        {savedState > 0 && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleUseSavedState}
            disabled={loading}
          >
            <MapPin className="size-3.5 text-primary" />
            Use my saved state ({getStateLabel(savedState)})
          </Button>
        )}
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-xl border border-border bg-card p-4 sm:p-5 space-y-4"
      >
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-1.5 sm:col-span-2 lg:col-span-1">
            <Label htmlFor="tourist_doc_search">Doctor or City</Label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
              <Input
                id="tourist_doc_search"
                placeholder="e.g., Panaji, Sharma..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label>State / Region</Label>
            <Select value={selectedState} onValueChange={setSelectedState}>
              <SelectTrigger>
                <SelectValue placeholder="All States" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All States</SelectItem>
                {STATE_OPTIONS.map((opt) => (
                  <SelectItem key={opt.code} value={String(opt.code)}>
                    {opt.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label>Specialty</Label>
            <Select
              value={selectedSpecialty}
              onValueChange={setSelectedSpecialty}
            >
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

          <div className="space-y-1.5">
            <Label htmlFor="tourist_doc_pincode">Pincode</Label>
            <Input
              id="tourist_doc_pincode"
              type="number"
              min={1}
              placeholder="e.g., 403001"
              value={pincodeInput}
              onChange={(e) => setPincodeInput(e.target.value)}
            />
          </div>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-t border-border/70 pt-3">
          <label className="inline-flex items-center gap-2 text-sm text-foreground cursor-pointer select-none">
            <input
              type="checkbox"
              checked={englishOnly}
              onChange={(e) => setEnglishOnly(e.target.checked)}
              className="size-4 rounded border-input accent-primary cursor-pointer"
            />
            <span>English-speaking doctors only</span>
          </label>

          <div className="flex gap-2">
            <Button type="submit" disabled={loading}>
              {loading && <Loader2 className="size-4 animate-spin" />}
              Apply Filters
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
        </div>
      </form>

      {error && (
        <Alert variant="destructive">
          <AlertCircle className="size-4 shrink-0 mt-0.5" />
          <div>
            <AlertTitle>Could Not Load Doctors</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </div>
        </Alert>
      )}

      {loading ? (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <Skeleton key={idx} className="h-52 rounded-xl" />
          ))}
        </div>
      ) : visibleDoctors.length === 0 ? (
        <Card className="py-12">
          <CardContent className="text-center space-y-3">
            <p className="font-heading text-lg font-semibold">
              No doctors matched your filters
            </p>
            <p className="mx-auto max-w-md text-sm text-muted-foreground">
              Try clearing your pincode, switching to All States, or turning off
              the English-only filter to see more available doctors.
            </p>
            <Button type="button" variant="outline" onClick={handleReset}>
              Reset All Filters
            </Button>
          </CardContent>
        </Card>
      ) : (
        <>
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {visibleDoctors.map((doctor) => (
              <DoctorCard key={doctor.id} doctor={doctor} />
            ))}
          </div>

          {hasMore && (
            <div className="flex justify-center pt-2">
              <Button
                type="button"
                variant="outline"
                disabled={loadingMore}
                onClick={() =>
                  void runSearch({
                    append: true,
                    lastIndex: nextLastIndex,
                    search: searchTerm,
                    state: selectedState,
                    specialty: selectedSpecialty,
                    pincode: pincodeInput,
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
