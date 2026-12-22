import { useEffect, useState, type FormEvent } from 'react'
import { AlertCircle, CheckCircle2, Loader2, Save } from 'lucide-react'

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
import { STATE_OPTIONS } from '@/constants/regions'
import { useTouristProfile } from '@/features/tourist/TouristDashboardShell'
import { ApiError } from '@/services/apiClient'
import { updateTouristProfile } from '@/services/touristApi'
import type { UpdateTouristDTO } from '@/types/tourist'

export function TouristProfilePage() {
  const { tourist, setTourist } = useTouristProfile()

  const [fullName, setFullName] = useState('')
  const [phone, setPhone] = useState('')

  const [street, setStreet] = useState('')
  const [city, setCity] = useState('')
  const [stateCode, setStateCode] = useState('1')
  const [country, setCountry] = useState('India')
  const [postalCode, setPostalCode] = useState('')

  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [savedMessage, setSavedMessage] = useState<string | null>(null)

  useEffect(() => {
    if (!tourist) return
    setFullName(tourist.full_name || '')
    setPhone(tourist.phone || '')

    setStreet(tourist.address?.street || '')
    setCity(tourist.address?.city || '')
    setStateCode(
      tourist.address?.state && tourist.address.state > 0
        ? String(tourist.address.state)
        : '1',
    )
    setCountry(tourist.address?.country || 'India')
    setPostalCode(
      tourist.address?.postal_code && tourist.address.postal_code > 0
        ? String(tourist.address.postal_code)
        : '',
    )
  }, [tourist])

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    setSavedMessage(null)

    const payload: UpdateTouristDTO = {}

    const trimmedName = fullName.trim()
    if (trimmedName) {
      if (trimmedName.length < 2 || trimmedName.length > 120) {
        setError('Full name must be between 2 and 120 characters.')
        return
      }
      payload.full_name = trimmedName
    }

    const trimmedPhone = phone.trim()
    if (trimmedPhone) {
      if (trimmedPhone.length < 7 || trimmedPhone.length > 20) {
        setError('Phone number must be between 7 and 20 characters.')
        return
      }
      payload.phone = trimmedPhone
    }

    const trimmedStreet = street.trim()
    const trimmedCity = city.trim()
    const trimmedCountry = country.trim()
    const trimmedPostal = postalCode.trim()

    const hasAnyAddressInput =
      Boolean(trimmedStreet) || Boolean(trimmedCity) || Boolean(trimmedPostal)

    if (hasAnyAddressInput) {
      const parsedState = Number.parseInt(stateCode, 10)
      const parsedPostal = Number.parseInt(trimmedPostal, 10)

      if (trimmedStreet.length < 3 || trimmedStreet.length > 200) {
        setError('Street address must be between 3 and 200 characters.')
        return
      }
      if (trimmedCity.length < 2 || trimmedCity.length > 100) {
        setError('City must be between 2 and 100 characters.')
        return
      }
      if (trimmedCountry.length < 2 || trimmedCountry.length > 100) {
        setError('Country must be between 2 and 100 characters.')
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
        street: trimmedStreet,
        city: trimmedCity,
        state: parsedState,
        country: trimmedCountry,
        postal_code: parsedPostal,
      }
    }

    if (Object.keys(payload).length === 0) {
      setError('Please provide at least one profile field to update.')
      return
    }

    setSaving(true)
    try {
      const updated = await updateTouristProfile(payload)
      setTourist(updated)
      setSavedMessage('Your traveler profile has been updated.')
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'Could not update your traveler profile.',
      )
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-heading text-2xl font-bold tracking-tight text-foreground">
          My Traveler Profile
        </h2>
        <p className="text-sm text-muted-foreground">
          Keep your contact phone and home or stay address up to date for quick
          medical assistance.
        </p>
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
            <CardTitle>Personal &amp; Contact Information</CardTitle>
            <CardDescription>
              Your email is linked to your login session and cannot be changed
              here.
            </CardDescription>
          </CardHeader>
          <CardContent className="px-6 grid gap-4 sm:grid-cols-3">
            <div className="space-y-1.5">
              <Label htmlFor="tourist_profile_name">Full Name</Label>
              <Input
                id="tourist_profile_name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
                minLength={2}
                maxLength={120}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="tourist_profile_phone">Phone Number</Label>
              <Input
                id="tourist_profile_phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
                minLength={7}
                maxLength={20}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="tourist_profile_email">Account Email</Label>
              <Input
                id="tourist_profile_email"
                type="email"
                value={tourist?.email || ''}
                disabled
                className="bg-muted/60 text-muted-foreground"
              />
            </div>
          </CardContent>
        </Card>

        <Card className="py-6">
          <CardHeader className="px-6">
            <CardTitle>Home or Stay Address</CardTitle>
            <CardDescription>
              Optional — if provided, please fill out all address fields
              together.
            </CardDescription>
          </CardHeader>
          <CardContent className="px-6 space-y-5">
            <div className="space-y-1.5">
              <Label htmlFor="tourist_profile_street">Street Address</Label>
              <Input
                id="tourist_profile_street"
                placeholder="42 Palm Beach Road, Calangute"
                value={street}
                onChange={(e) => setStreet(e.target.value)}
                maxLength={200}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-4">
              <div className="space-y-1.5">
                <Label htmlFor="tourist_profile_city">City</Label>
                <Input
                  id="tourist_profile_city"
                  placeholder="Panaji"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  maxLength={100}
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
                <Label htmlFor="tourist_profile_postal">
                  Postal Code / Pincode
                </Label>
                <Input
                  id="tourist_profile_postal"
                  type="number"
                  min={1}
                  placeholder="403001"
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="tourist_profile_country">Country</Label>
                <Input
                  id="tourist_profile_country"
                  placeholder="India"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  maxLength={100}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-end">
          <Button type="submit" size="lg" disabled={saving}>
            {saving ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Save className="size-4" />
            )}
            Save Profile
          </Button>
        </div>
      </form>
    </div>
  )
}
