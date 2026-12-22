export interface TouristAddress {
  street: string
  city: string
  state: number
  country: string
  postal_code: number
}

export interface Tourist {
  id: string
  user_id: string
  full_name: string
  phone: string
  email: string
  address: TouristAddress
  created_at: string
  updated_at: string
}

export interface UpdateTouristDTO {
  full_name?: string
  phone?: string
  address?: TouristAddress
}
