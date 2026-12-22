export type UserRole = 'clinic' | 'tourist'

export interface ClinicRegisterDTO {
  clinic_name: string
  mobile: string
  email: string
  password: string
}

export interface RegisterResponseData {
  user_id: string
}

export interface AuthLoginDTO {
  email: string
  password: string
}

export interface AuthUser {
  id: string
  username: string
  email: string
  created_at: string
}

export interface LoginResponseDTO {
  user: AuthUser
  access_token: string
  refresh_token: string
  token_type: string
  expires_in: number
}

export interface TokenPairDTO {
  access_token: string
  refresh_token: string
  token_type: string
  expires_in: number
}

export interface TouristRegisterDTO {
  full_name: string
  mobile: string
  email: string
  password: string
}
