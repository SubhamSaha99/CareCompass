import { useEffect, useState, type FormEvent } from 'react'
import {
  AlertCircle,
  CheckCircle2,
  LocateFixed,
  Loader2,
  Save,
} from 'lucide-react'

import { ClinicVerificationBadge } from '@/components/common/StatusBadge'
import { TagInput } from '@/components/common/TagInput'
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
import { COMMON_CLINIC_SERVICES, STATE_OPTIONS } from '@/constants/regions'
import { useDashboardClinic } from '@/features/dashboard/DashboardShell'
import { ApiError } from '@/services/apiClient'
import { updateClinicProfile } from '@/services/clinicApi'
import type { UpdateClinicDTO } from '@/types/clinic'

export function DashboardProfilePage() {
  const { clinic, setClinic } = useDashboardClinic()

  const [clinicName, setClinicName] = useState('')
  const [contactNumber, setContactNumber] = useState('')
  const [contactEmail, setContactEmail] = useState('')

  const [street, setStreet] = useState('')
  const [city, setCity] = useState('')
  const [stateCode, setStateCode] = useState('1')
  const [country, setCountry] = useState('India')
  const [postalCode, setPostalCode] = useState('')

  const [longitude, setLongitude] = useState('')
  const [latitude, setLatitude] = useState('')
  const [services, setServices] = useState<string[]>([])

  const [saving, setSaving] = useState(false)
  const [locating, setLocating] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [savedMessage, setSavedMessage] = useState<string | null>(null)

  useEffect(() => {
    if (!clinic) return
    setClinicName(clinic.name || '')
    setContactNumber(clinic.contact_number || '')
    setContactEmail(clinic.contact_email || '')

    setStreet(clinic.address?.street || '')
    setCity(clinic.address?.city || '')
    setStateCode(
      clinic.address?.state && clinic.address.state > 0
        ? String(clinic.address.state)
        : '1',
    )
    setCountry(clinic.address?.country || 'India')
    setPostalCode(
      clinic.address?.postal_code && clinic.address.postal_code > 0
        ? String(clinic.address.postal_code)
        : '',
    )

    if (clinic.location?.coordinates?.length === 2) {
      setLongitude(String(clinic.location.coordinates[0]))
      setLatitude(String(clinic.location.coordinates[1]))
    }
    setServices(clinic.services ?? [])
  }, [clinic])

  const handleUseGps = () => {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser.')
      return
    }
    setLocating(true)
    setError(null)
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLongitude(position.coords.longitude.toFixed(6))
        setLatitude(position.coords.latitude.toFixed(6))
        setLocating(false)
      },
      () => {
        setError('Could not retrieve GPS coordinates. Enter them manually.')
        setLocating(false)
      },
    )
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    setSavedMessage(null)

    const payload: UpdateClinicDTO = {}

    if (clinicName.trim()) {
      if (clinicName.trim().length < 2 || clinicName.trim().length > 120) {
        setError('Clinic name must be between 2 and 120 characters.')
        return
      }
      payload.clinic_name = clinicName.trim()
    }

    if (contactNumber.trim()) {
      if (contactNumber.trim().length < 7 || contactNumber.trim().length > 20) {
        setError('Contact number must be between 7 and 20 characters.')
        return
      }
      payload.contact_number = contactNumber.trim()
    }

    if (contactEmail.trim()) {
      payload.contact_email = contactEmail.trim()
    }

    const hasAnyAddressInput =
      Boolean(street.trim()) ||
      Boolean(city.trim()) ||
      Boolean(postalCode.trim())

    if (hasAnyAddressInput) {
      const parsedState = Number.parseInt(stateCode, 10)
      const parsedPostal = Number.parseInt(postalCode.trim(), 10)

      if (street.trim().length < 3) {
        setError('Street address must be at least 3 characters.')
        return
      }
      if (city.trim().length < 2 || country.trim().length < 2) {
        setError('City and country must each be at least 2 characters.')
        return
      }
      if (Number.isNaN(parsedState) || parsedState < 1) {
        setError('Please select a valid state.')
        return
      }
      if (Number.isNaN(parsedPostal) || parsedPostal < 1) {
        setError('Please enter a valid numeric postal code.')
        return
      }

      payload.address = {
        street: street.trim(),
        city: city.trim(),
        state: parsedState,
        country: country.trim(),
        postal_code: parsedPostal,
      }
    }

    if (longitude.trim() || latitude.trim()) {
      const parsedLng = Number.parseFloat(longitude.trim())
      const parsedLat = Number.parseFloat(latitude.trim())
      if (
        Number.isNaN(parsedLng) ||
        Number.isNaN(parsedLat) ||
        parsedLng < -180 ||
        parsedLng > 180 ||
        parsedLat < -90 ||
        parsedLat > 90
      ) {
        setError(
          'Location requires valid Longitude (-180..180) and Latitude (-90..90).',
        )
        return
      }
      payload.location = {
        type: 'Point',
        coordinates: [parsedLng, parsedLat],
      }
    }

    payload.services = services

    setSaving(true)
    try {
      const updated = await updateClinicProfile(payload)
      setClinic(updated)
      setSavedMessage('Clinic profile updated successfully.')
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'Could not update clinic profile.',
      )
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-heading text-2xl font-bold tracking-tight text-foreground">
            Clinic Profile &amp; Settings
          </h2>
          <p className="text-sm text-muted-foreground">
            Update contact channels, street address, GeoJSON coordinates, and
            tourist services.
          </p>
        </div>
        <ClinicVerificationBadge status={clinic?.verification_status} />
      </div>

      {savedMessage && (
        <Alert variant="success">
          <CheckCircle2 className="size-4 shrink-0 mt-0.5" />
          <div>
            <AlertTitle>Profile Saved</AlertTitle>
            <AlertDescription>{savedMessage}</AlertDescription>
          </div>
        </Alert>
      )}

      {error && (
        <Alert variant="destructive">
          <AlertCircle className="size-4 shrink-0 mt-0.5" />
          <div>
            <AlertTitle>Update Failed</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </div>
        </Alert>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <Card className="py-6">
          <CardHeader className="px-6">
            <CardTitle>General &amp; Contact Information</CardTitle>
            <CardDescription>
              Used by CareCompass travelers and medical helpline coordinators.
            </CardDescription>
          </CardHeader>
          <CardContent className="px-6 grid gap-4 sm:grid-cols-3">
            <div className="space-y-1.5">
              <Label htmlFor="profile_name">Clinic Name</Label>
              <Input
                id="profile_name"
                value={clinicName}
                onChange={(e) => setClinicName(e.target.value)}
                required
                minLength={2}
                maxLength={120}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="profile_phone">Contact Number</Label>
              <Input
                id="profile_phone"
                value={contactNumber}
                onChange={(e) => setContactNumber(e.target.value)}
                required
                minLength={7}
                maxLength={20}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="profile_email">Contact Email</Label>
              <Input
                id="profile_email"
                type="email"
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
              />
            </div>
          </CardContent>
        </Card>

        <Card className="py-6">
          <CardHeader className="px-6">
            <CardTitle>Physical Address &amp; Coordinates</CardTitle>
            <CardDescription>
              Complete all address fields together so tourists can navigate
              reliably.
            </CardDescription>
          </CardHeader>
          <CardContent className="px-6 space-y-5">
            <div className="space-y-1.5">
              <Label htmlFor="profile_street">Street Address</Label>
              <Input
                id="profile_street"
                placeholder="12 Marine Drive, Near Tourist Plaza"
                value={street}
                onChange={(e) => setStreet(e.target.value)}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-4">
              <div className="space-y-1.5">
                <Label htmlFor="profile_city">City</Label>
                <Input
                  id="profile_city"
                  placeholder="Panaji"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                />
              </div>

              <div className="space-y-1.5">
                <Label>State</Label>
                <Select value={stateCode} onValueChange={setStateCode}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select state" />
                  </SelectTrigger>
                  <SelectContent>
                    {STATE_OPTIONS.map((opt) => (
                      <SelectItem key={opt.code} value={String(opt.code)}>
                        {opt.name} (#{opt.code})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="profile_postal">Postal Code / Pincode</Label>
                <Input
                  id="profile_postal"
                  type="number"
                  min={1}
                  placeholder="403001"
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="profile_country">Country</Label>
                <Input
                  id="profile_country"
                  placeholder="India"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                />
              </div>
            </div>

            <div className="rounded-xl border border-border bg-muted/30 p-4 space-y-3">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm font-semibold text-foreground">
                    GeoJSON Location Coordinates
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Stored as [longitude, latitude] for distance-based clinic
                    matching.
                  </p>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleUseGps}
                  disabled={locating}
                >
                  {locating ? (
                    <Loader2 className="size-3.5 animate-spin" />
                  ) : (
                    <LocateFixed className="size-3.5" />
                  )}
                  Use Current GPS
                </Button>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="profile_lng">Longitude (-180 to 180)</Label>
                  <Input
                    id="profile_lng"
                    type="number"
                    step="any"
                    placeholder="73.827800"
                    value={longitude}
                    onChange={(e) => setLongitude(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="profile_lat">Latitude (-90 to 90)</Label>
                  <Input
                    id="profile_lat"
                    type="number"
                    step="any"
                    placeholder="15.490900"
                    value={latitude}
                    onChange={(e) => setLatitude(e.target.value)}
                  />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="py-6">
          <CardHeader className="px-6">
            <CardTitle>Tourist Services &amp; Support Capabilities</CardTitle>
            <CardDescription>
              Highlight capabilities that matter to visiting travelers.
            </CardDescription>
          </CardHeader>
          <CardContent className="px-6">
            <TagInput
              values={services}
              onChange={setServices}
              suggestions={COMMON_CLINIC_SERVICES}
              maxItems={30}
              placeholder="e.g., 24/7 Tourist Helpline, Travel Insurance Desk"
            />
          </CardContent>
        </Card>

        <div className="flex justify-end">
          <Button type="submit" size="lg" disabled={saving}>
            {saving ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Save className="size-4" />
            )}
            Save Clinic Profile
          </Button>
        </div>
      </form>
    </div>
  )
}
