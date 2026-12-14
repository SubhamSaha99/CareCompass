export interface StateOption {
  code: number
  name: string
}

export const STATE_OPTIONS: StateOption[] = [
  { code: 1, name: 'Delhi NCR' },
  { code: 2, name: 'Maharashtra' },
  { code: 3, name: 'Karnataka' },
  { code: 4, name: 'Goa' },
  { code: 5, name: 'Kerala' },
  { code: 6, name: 'Rajasthan' },
  { code: 7, name: 'Tamil Nadu' },
  { code: 8, name: 'West Bengal' },
  { code: 9, name: 'Telangana' },
  { code: 10, name: 'Gujarat' },
  { code: 11, name: 'Uttar Pradesh' },
  { code: 12, name: 'Himachal Pradesh' },
  { code: 13, name: 'Uttarakhand' },
  { code: 14, name: 'Punjab' },
  { code: 15, name: 'Assam' },
]

export function getStateLabel(code?: number): string {
  if (!code) return 'Not set'
  const match = STATE_OPTIONS.find((item) => item.code === code)
  return match ? `${match.name} (#${code})` : `State #${code}`
}

export interface ClinicTypeOption {
  value: number
  label: string
  description: string
}

export const CLINIC_TYPE_OPTIONS: ClinicTypeOption[] = [
  {
    value: 1,
    label: 'Outpatient Clinic',
    description: 'Walk-in medical clinics & specialist practices',
  },
  {
    value: 2,
    label: 'Multi-Specialty Hospital',
    description: '24/7 inpatient, urgent care & diagnostics',
  },
  {
    value: 3,
    label: 'Traveler Urgent Care',
    description: 'Dedicated tourist health & travel medicine center',
  },
]

export const COMMON_SPECIALTIES = [
  'General Medicine',
  'Internal Medicine',
  'Pediatrics',
  'Cardiology',
  'Dermatology',
  'Orthopedics',
  'Emergency Care',
  'Travel Medicine',
  'ENT',
  'Dentistry',
  'Gynecology',
  'Ophthalmology',
]

export const COMMON_LANGUAGES = [
  'English',
  'Hindi',
  'Spanish',
  'French',
  'German',
  'Japanese',
  'Arabic',
  'Mandarin',
  'Tamil',
  'Bengali',
  'Marathi',
  'Malayalam',
]

export const COMMON_QUALIFICATIONS = [
  'MBBS',
  'MD',
  'MS',
  'DNB',
  'BDS',
  'MDS',
  'FRCP',
  'MRCP',
]

export const COMMON_CLINIC_SERVICES = [
  '24/7 Tourist Helpline',
  'English-Speaking Desk',
  'Transparent Fixed Pricing',
  'Travel Insurance Desk',
  'Walk-in Urgent Care',
  'On-site Diagnostics & Lab',
  'Teleconsultation Follow-up',
  'In-house Pharmacy',
]
