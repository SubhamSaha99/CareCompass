import { useEffect, useState, type FormEvent } from 'react'
import { AlertCircle, Loader2, UserPlus } from 'lucide-react'

import { TagInput } from '@/components/common/TagInput'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  COMMON_LANGUAGES,
  COMMON_QUALIFICATIONS,
  COMMON_SPECIALTIES,
  STATE_OPTIONS,
} from '@/constants/regions'
import { ApiError } from '@/services/apiClient'
import { addDoctor } from '@/services/doctorApi'
import type { Clinic } from '@/types/clinic'
import type { Doctor } from '@/types/doctor'

interface AddDoctorDialogProps {
  clinic: Clinic | null
  onDoctorAdded: (doctor: Doctor) => void
}

export function AddDoctorDialog({
  clinic,
  onDoctorAdded,
}: AddDoctorDialogProps) {
  const [open, setOpen] = useState(false)

  const [fullName, setFullName] = useState('')
  const [city, setCity] = useState('')
  const [country, setCountry] = useState('India')
  const [stateCode, setStateCode] = useState('1')
  const [pincode, setPincode] = useState('')
  const [consultationFee, setConsultationFee] = useState('500')
  const [qualifications, setQualifications] = useState<string[]>(['MBBS'])
  const [specialties, setSpecialties] = useState<string[]>([
    'General Medicine',
  ])
  const [languages, setLanguages] = useState<string[]>(['English'])

  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!open || !clinic) return
    if (clinic.address?.city) setCity(clinic.address.city)
    if (clinic.address?.country) setCountry(clinic.address.country)
    if (clinic.address?.state && clinic.address.state > 0) {
      setStateCode(String(clinic.address.state))
    }
    if (clinic.address?.postal_code && clinic.address.postal_code > 0) {
      setPincode(String(clinic.address.postal_code))
    }
  }, [open, clinic])

  const resetForm = () => {
    setFullName('')
    setCity(clinic?.address?.city || '')
    setCountry(clinic?.address?.country || 'India')
    setStateCode(
      clinic?.address?.state && clinic.address.state > 0
        ? String(clinic.address.state)
        : '1',
    )
    setPincode(
      clinic?.address?.postal_code && clinic.address.postal_code > 0
        ? String(clinic.address.postal_code)
        : '',
    )
    setConsultationFee('500')
    setQualifications(['MBBS'])
    setSpecialties(['General Medicine'])
    setLanguages(['English'])
    setError(null)
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)

    const trimmedName = fullName.trim()
    const trimmedCity = city.trim()
    const trimmedCountry = country.trim()
    const parsedState = Number.parseInt(stateCode, 10)
    const parsedPincode = Number.parseInt(pincode, 10)
    const parsedFee = Number.parseInt(consultationFee, 10)

    if (trimmedName.length < 2 || trimmedName.length > 120) {
      setError('Doctor full name must be between 2 and 120 characters.')
      return
    }
    if (trimmedCity.length < 2 || trimmedCountry.length < 2) {
      setError('City and country are required.')
      return
    }
    if (Number.isNaN(parsedState) || parsedState < 1) {
      setError('Please select a valid state.')
      return
    }
    if (Number.isNaN(parsedPincode) || parsedPincode < 1) {
      setError('Please enter a valid numeric pincode / postal code.')
      return
    }
    if (Number.isNaN(parsedFee) || parsedFee < 0) {
      setError('Consultation fee must be 0 or greater.')
      return
    }
    if (qualifications.length === 0) {
      setError('Add at least one medical qualification (e.g., MBBS, MD).')
      return
    }
    if (specialties.length === 0) {
      setError('Add at least one medical specialty.')
      return
    }
    if (languages.length === 0) {
      setError('Add at least one spoken language.')
      return
    }

    setSubmitting(true)
    try {
      const created = await addDoctor({
        full_name: trimmedName,
        city: trimmedCity,
        country: trimmedCountry,
        state: parsedState,
        pincode: parsedPincode,
        qualifications,
        specialties,
        languages,
        consultation_fee: parsedFee,
      })
      onDoctorAdded(created)
      resetForm()
      setOpen(false)
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'Could not add doctor. Please review the details and try again.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        setOpen(nextOpen)
        if (!nextOpen) setError(null)
      }}
    >
      <DialogTrigger asChild>
        <Button>
          <UserPlus className="size-4" />
          Add Doctor
        </Button>
      </DialogTrigger>

      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Publish a Doctor to CareCompass</DialogTitle>
          <DialogDescription>
            Provide transparent consultation fees, spoken languages, and
            credentials so travelers can find and book with confidence.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <Alert variant="destructive">
              <AlertCircle className="size-4 shrink-0 mt-0.5" />
              <div>
                <AlertTitle>Could not add doctor</AlertTitle>
                <AlertDescription>{error}</AlertDescription>
              </div>
            </Alert>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="doc_full_name">Doctor Full Name</Label>
              <Input
                id="doc_full_name"
                placeholder="Dr. Ananya Mehta"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="doc_fee">Consultation Fee (INR)</Label>
              <Input
                id="doc_fee"
                type="number"
                min={0}
                placeholder="500"
                value={consultationFee}
                onChange={(e) => setConsultationFee(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-4">
            <div className="space-y-1.5 sm:col-span-1">
              <Label htmlFor="doc_city">City</Label>
              <Input
                id="doc_city"
                placeholder="Panaji"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                required
              />
            </div>

            <div className="space-y-1.5 sm:col-span-1">
              <Label>State</Label>
              <Select value={stateCode} onValueChange={setStateCode}>
                <SelectTrigger>
                  <SelectValue placeholder="State" />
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

            <div className="space-y-1.5 sm:col-span-1">
              <Label htmlFor="doc_pincode">Pincode</Label>
              <Input
                id="doc_pincode"
                type="number"
                min={1}
                placeholder="403001"
                value={pincode}
                onChange={(e) => setPincode(e.target.value)}
                required
              />
            </div>

            <div className="space-y-1.5 sm:col-span-1">
              <Label htmlFor="doc_country">Country</Label>
              <Input
                id="doc_country"
                placeholder="India"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="doc_qualifications">
              Qualifications ({qualifications.length}/10)
            </Label>
            <TagInput
              id="doc_qualifications"
              values={qualifications}
              onChange={setQualifications}
              suggestions={COMMON_QUALIFICATIONS}
              maxItems={10}
              placeholder="e.g., MBBS, MD"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="doc_specialties">
              Medical Specialties ({specialties.length}/20)
            </Label>
            <TagInput
              id="doc_specialties"
              values={specialties}
              onChange={setSpecialties}
              suggestions={COMMON_SPECIALTIES}
              maxItems={20}
              placeholder="e.g., General Medicine, Travel Medicine"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="doc_languages">
              Spoken Languages ({languages.length}/20)
            </Label>
            <TagInput
              id="doc_languages"
              values={languages}
              onChange={setLanguages}
              suggestions={COMMON_LANGUAGES}
              maxItems={20}
              placeholder="e.g., English, Hindi, Spanish"
            />
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              disabled={submitting}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={submitting}>
              {submitting && <Loader2 className="size-4 animate-spin" />}
              Publish Doctor
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
