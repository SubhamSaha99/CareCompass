import { apiRequest } from '@/services/apiClient'
import type {
  LoginDTO,
  LoginResponseDTO,
  RegisterDTO,
  RegisterResponseData,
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
