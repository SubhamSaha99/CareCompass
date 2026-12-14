import { apiRequest } from '@/services/apiClient'
import type { Clinic, UpdateClinicDTO } from '@/types/clinic'

export async function getClinicProfile(): Promise<Clinic> {
  return apiRequest<Clinic>('/clinics/clinic-profile', {
    method: 'GET',
    requiresAuth: true,
  })
}

export async function updateClinicProfile(
  payload: UpdateClinicDTO,
): Promise<Clinic> {
  return apiRequest<Clinic>('/clinics/clinic-profile', {
    method: 'PATCH',
    body: payload,
    requiresAuth: true,
  })
}
