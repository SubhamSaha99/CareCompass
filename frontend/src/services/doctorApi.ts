import { apiRequest } from '@/services/apiClient'
import type {
  AddDoctorDTO,
  Doctor,
  DoctorListResponseDTO,
  ListDoctorsQuery,
} from '@/types/doctor'

function buildDoctorQueryString(query: ListDoctorsQuery): string {
  const params = new URLSearchParams()

  if (query.last_index !== undefined && query.last_index >= 0) {
    params.set('last_index', String(query.last_index))
  }
  if (query.limit !== undefined && query.limit > 0) {
    params.set('limit', String(query.limit))
  }
  if (query.specialties && query.specialties.length > 0) {
    for (const specialty of query.specialties) {
      const trimmed = specialty.trim()
      if (trimmed) params.append('specialties', trimmed)
    }
  }
  if (query.state !== undefined && query.state >= 1) {
    params.set('state', String(query.state))
  }
  if (query.pincode !== undefined && query.pincode >= 1) {
    params.set('pincode', String(query.pincode))
  }
  if (query.search && query.search.trim()) {
    params.set('search', query.search.trim())
  }

  const serialized = params.toString()
  return serialized ? `?${serialized}` : ''
}

export async function searchDoctors(
  query: ListDoctorsQuery = {},
): Promise<DoctorListResponseDTO> {
  const qs = buildDoctorQueryString(query)
  return apiRequest<DoctorListResponseDTO>(`/doctors/search${qs}`, {
    method: 'GET',
  })
}

export async function listClinicDoctors(
  clinicID: string,
  query: ListDoctorsQuery = {},
): Promise<DoctorListResponseDTO> {
  const qs = buildDoctorQueryString(query)
  return apiRequest<DoctorListResponseDTO>(`/clinics/${clinicID}/doctors${qs}`, {
    method: 'GET',
  })
}

export async function addDoctor(payload: AddDoctorDTO): Promise<Doctor> {
  return apiRequest<Doctor>('/doctors/add', {
    method: 'POST',
    body: payload,
    requiresAuth: true,
  })
}
