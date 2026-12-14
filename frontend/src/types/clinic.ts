export interface ClinicAddress {
  street: string
  city: string
  country: string
  state: number
  postal_code: number
}

export interface GeoJSONPoint {
  type: 'Point'
  coordinates: [number, number] // [longitude, latitude]
}

export interface Clinic {
  id: string
  name: string
  contact_number: string
  contact_email?: string
  address: ClinicAddress
  location?: GeoJSONPoint
  services?: string[]
  verification_status: number
  created_at: string
  updated_at: string
}

export interface UpdateClinicDTO {
  clinic_name?: string
  contact_number?: string
  contact_email?: string
  address?: {
    street: string
    city: string
    state: number
    country: string
    postal_code: number
  }
  location?: GeoJSONPoint
  services?: string[]
}
