import { apiRequest } from '@/services/apiClient'
import type {
  LoginDTO,
  LoginResponseDTO,
  RegisterDTO,
  RegisterResponseData,
  TokenPairDTO,
} from '@/types/auth'

export async function registerClinic(
  payload: RegisterDTO,
): Promise<RegisterResponseData> {
  return apiRequest<RegisterResponseData>('/auth/Register', {
    method: 'POST',
    body: payload,
  })
}

export async function loginClinic(
  payload: LoginDTO,
): Promise<LoginResponseDTO> {
  return apiRequest<LoginResponseDTO>('/auth/Login', {
    method: 'POST',
    body: payload,
  })
}

export async function logoutClinic(): Promise<void> {
  await apiRequest<null>('/auth/Logout', {
    method: 'POST',
    requiresAuth: true,
  })
}

export async function refreshClinic(refreshToken: string): Promise<TokenPairDTO> {
  return apiRequest<TokenPairDTO>('/auth/Refresh', {
    method: 'POST',
    body: { refresh_token: refreshToken },
  })
}
