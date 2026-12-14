export interface Doctor {
  id: string
  clinic_id: string
  full_name: string
  city: string
  country: string
  state: number
  pincode: number
  qualifications: string[]
  specialties: string[]
  languages: string[]
  consultation_fee: number
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface AddDoctorDTO {
  full_name: string
  city: string
  country: string
  state: number
  pincode: number
  qualifications: string[]
  specialties: string[]
  languages: string[]
  consultation_fee: number
}

export interface ListDoctorsQuery {
  last_index?: number
  limit?: number
  specialties?: string[]
  state?: number
  pincode?: number
  search?: string
}

export interface DoctorListResponseDTO {
  doctors: Doctor[]
  last_index: number
  next_last_index: number
  has_more: boolean
}
