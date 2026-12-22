import { apiRequest } from '@/services/apiClient'
import type { Tourist, UpdateTouristDTO } from '@/types/tourist'

let pendingTouristProfile: Promise<Tourist> | null = null

export async function getTouristProfile(): Promise<Tourist> {
  if (pendingTouristProfile) {
    return pendingTouristProfile
  }

  pendingTouristProfile = apiRequest<Tourist>('/tourists/tourist-profile', {
    method: 'GET',
    requiresAuth: true,
  }).finally(() => {
    pendingTouristProfile = null
  })

  return pendingTouristProfile
}

export async function updateTouristProfile(
  payload: UpdateTouristDTO,
): Promise<Tourist> {
  return apiRequest<Tourist>('/tourists/tourist-profile', {
    method: 'PATCH',
    body: payload,
    requiresAuth: true,
  })
}
