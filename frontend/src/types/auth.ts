export interface RegisterDTO {
  clinic_name: string
  mobile: string
  email: string
  type: number
  password: string
}

export interface RegisterResponseData {
  user_id: string
}

export interface LoginDTO {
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
