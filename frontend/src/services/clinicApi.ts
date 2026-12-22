import { apiRequest } from '@/services/apiClient'
import type { Clinic, UpdateClinicDTO } from '@/types/clinic'

let pendingClinicProfile: Promise<Clinic> | null = null

export async function getClinicProfile(): Promise<Clinic> {
  if (pendingClinicProfile) {
    return pendingClinicProfile
  }

  pendingClinicProfile = apiRequest<Clinic>('/clinics/clinic-profile', {
    method: 'GET',
    requiresAuth: true,
  }).finally(() => {
    pendingClinicProfile = null
  })

  return pendingClinicProfile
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
