import { useCallback, useEffect, useRef, useState } from 'react'
import { AlertCircle } from 'lucide-react'
import { Outlet, useOutletContext } from 'react-router-dom'

import { DashboardLayout } from '@/components/layout/DashboardLayout'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { ApiError } from '@/services/apiClient'
import { getClinicProfile } from '@/services/clinicApi'
import type { Clinic } from '@/types/clinic'

export interface DashboardOutletContext {
  clinic: Clinic | null
  clinicLoading: boolean
  refreshClinic: () => Promise<void>
  setClinic: (clinic: Clinic) => void
}

export function useDashboardClinic(): DashboardOutletContext {
  return useOutletContext<DashboardOutletContext>()
}

export function DashboardShell() {
  const [clinic, setClinic] = useState<Clinic | null>(null)
  const [clinicLoading, setClinicLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const latestRequestId = useRef(0)

  const refreshClinic = useCallback(async () => {
    const requestId = ++latestRequestId.current
    setClinicLoading(true)
    setError(null)
    try {
      const profile = await getClinicProfile()
      if (requestId !== latestRequestId.current) return
      setClinic(profile)
    } catch (err) {
      if (requestId !== latestRequestId.current) return
      const message =
        err instanceof ApiError
          ? err.message
          : 'Could not load your clinic profile.'
      setError(message)
    } finally {
      if (requestId === latestRequestId.current) {
        setClinicLoading(false)
      }
    }
  }, [])

  useEffect(() => {
    void refreshClinic()
    return () => {
      latestRequestId.current += 1
    }
  }, [refreshClinic])

  return (
    <DashboardLayout clinic={clinic}>
      {clinicLoading && !clinic ? (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, idx) => (
              <Skeleton key={idx} className="h-28 rounded-xl" />
            ))}
          </div>
          <Skeleton className="h-64 rounded-xl" />
        </div>
      ) : error && !clinic ? (
        <Alert variant="destructive">
          <AlertCircle className="size-4 shrink-0 mt-0.5" />
          <div className="space-y-3">
            <div>
              <AlertTitle>Unable to Load Clinic Profile</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </div>
            <Button variant="outline" size="sm" onClick={() => void refreshClinic()}>
              Retry
            </Button>
          </div>
        </Alert>
      ) : (
        <Outlet
          context={{
            clinic,
            clinicLoading,
            refreshClinic,
            setClinic,
          }}
        />
      )}
    </DashboardLayout>
  )
}
