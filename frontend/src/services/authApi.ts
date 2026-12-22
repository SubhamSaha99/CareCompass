import { apiRequest } from '@/services/apiClient'
import type {
  AuthLoginDTO,
  LoginResponseDTO,
  ClinicRegisterDTO,
  TouristRegisterDTO,
  RegisterResponseData,
  TokenPairDTO,
} from '@/types/auth'

export async function registerClinic(
  payload: ClinicRegisterDTO,
): Promise<RegisterResponseData> {
  return apiRequest<RegisterResponseData>('/auth/clinic/register', {
    method: 'POST',
    body: payload,
  })
}

export async function registerTourist(
  payload: TouristRegisterDTO,
): Promise<RegisterResponseData> {
  return apiRequest<RegisterResponseData>('/auth/tourist/register', {
    method: 'POST',
    body: payload,
  })
}

export async function loginTourist(payload: AuthLoginDTO): Promise<LoginResponseDTO> {
  return apiRequest<LoginResponseDTO>('/auth/tourist/login', {
    method: 'POST',
    body: payload,
  })
}

export async function loginClinic(
  payload: AuthLoginDTO,
): Promise<LoginResponseDTO> {
  return apiRequest<LoginResponseDTO>('/auth/clinic/login', {
    method: 'POST',
    body: payload,
  })
}

export async function logoutClinic(): Promise<void> {
  await apiRequest<null>('/auth/logout', {
    method: 'POST',
    requiresAuth: true,
  })
}

export async function refreshClinic(refreshToken: string): Promise<TokenPairDTO> {
  return apiRequest<TokenPairDTO>('/auth/refresh', {
    method: 'POST',
    body: { refresh_token: refreshToken },
  })
}
