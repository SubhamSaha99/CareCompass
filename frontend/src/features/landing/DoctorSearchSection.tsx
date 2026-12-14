import { useCallback, useEffect, useState, type FormEvent } from 'react'
import {
  AlertCircle,
  Loader2,
  RotateCcw,
  Search,
  SlidersHorizontal,
} from 'lucide-react'

import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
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
import { COMMON_SPECIALTIES, STATE_OPTIONS } from '@/constants/regions'
import { DoctorCard } from '@/features/landing/DoctorCard'
import { isEnglishSpeaker } from '@/lib/utils'
import { ApiError } from '@/services/apiClient'
import { searchDoctors } from '@/services/doctorApi'
import type { Doctor } from '@/types/doctor'

const PAGE_LIMIT = 9

export function DoctorSearchSection() {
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

  const runSearch = useCallback(
    async (opts: {
      append: boolean
      lastIndex: number
      search: string
      state: string
      specialty: string
      pincode: string
    }) => {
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

        const incoming = result?.doctors ?? []
        setDoctors((prev) => (opts.append ? [...prev, ...incoming] : incoming))
        setNextLastIndex(result?.next_last_index ?? 0)
        setHasMore(Boolean(result?.has_more))
      } catch (err) {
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
        setLoading(false)
        setLoadingMore(false)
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

  const visibleDoctors = englishOnly
    ? doctors.filter((doc) => isEnglishSpeaker(doc.languages))
    : doctors

  return (
    <section id="find-doctors" className="py-16 sm:py-20 bg-background">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-widest text-primary">
              Live Provider Directory
            </p>
            <h2 className="font-heading text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
              Find Verified Doctors With Clear Consultation Costs
            </h2>
            <p className="max-w-2xl text-sm sm:text-base text-muted-foreground">
              Search by city or doctor name, filter by medical specialty, state,
              or pincode, and confirm spoken languages before you visit.
            </p>
          </div>
          <Button
            type="button"
            variant={englishOnly ? 'default' : 'outline'}
            size="sm"
            onClick={() => setEnglishOnly((prev) => !prev)}
            className="self-start sm:self-auto"
          >
            <SlidersHorizontal className="size-3.5" />
            {englishOnly ? 'Showing English-Speaking' : 'Filter: English-Speaking'}
          </Button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-border bg-card p-4 sm:p-6 shadow-xs"
        >
          <div className="grid gap-4 md:grid-cols-12 items-end">
            <div className="md:col-span-4 space-y-1.5">
              <Label htmlFor="doctor-search">City or Doctor Name</Label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                <Input
                  id="doctor-search"
                  placeholder="e.g., Goa, Mumbai, Dr. Sharma"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9"
                />
              </div>
            </div>

            <div className="md:col-span-3 space-y-1.5">
              <Label>Specialty</Label>
              <Select
                value={selectedSpecialty}
                onValueChange={setSelectedSpecialty}
              >
                <SelectTrigger>
                  <SelectValue placeholder="All specialties" />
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

            <div className="md:col-span-2 space-y-1.5">
              <Label>State</Label>
              <Select value={selectedState} onValueChange={setSelectedState}>
                <SelectTrigger>
                  <SelectValue placeholder="All states" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All States</SelectItem>
                  {STATE_OPTIONS.map((state) => (
                    <SelectItem key={state.code} value={String(state.code)}>
                      {state.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="md:col-span-1 space-y-1.5">
              <Label htmlFor="doctor-pincode">Pincode</Label>
              <Input
                id="doctor-pincode"
                type="number"
                min={1}
                placeholder="403001"
                value={pincodeInput}
                onChange={(e) => setPincodeInput(e.target.value)}
              />
            </div>

            <div className="md:col-span-2 flex gap-2">
              <Button type="submit" className="flex-1" disabled={loading}>
                {loading ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <Search className="size-4" />
                )}
                Search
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
            <AlertCircle className="size-4 mt-0.5 shrink-0" />
            <div>
              <AlertTitle>Could not fetch live doctor listings</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </div>
          </Alert>
        )}

        {loading ? (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-border bg-card p-5 space-y-4"
              >
                <div className="flex justify-between gap-3">
                  <div className="space-y-2 flex-1">
                    <Skeleton className="h-5 w-44" />
                    <Skeleton className="h-3.5 w-32" />
                  </div>
                  <Skeleton className="h-12 w-20 rounded-lg" />
                </div>
                <Skeleton className="h-6 w-full" />
                <Skeleton className="h-6 w-3/4" />
              </div>
            ))}
          </div>
        ) : visibleDoctors.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-card/70 px-6 py-12 text-center space-y-3">
            <p className="font-heading text-lg font-semibold text-foreground">
              No matching doctors found
            </p>
            <p className="mx-auto max-w-md text-sm text-muted-foreground">
              Try clearing your filters, searching a broader city name, or
              calling our 24/7 Tourist Medical Helpline below for immediate local
              recommendations.
            </p>
            <Button variant="outline" onClick={handleReset}>
              Show All Available Doctors
            </Button>
          </div>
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
                  size="lg"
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
    </section>
  )
}
