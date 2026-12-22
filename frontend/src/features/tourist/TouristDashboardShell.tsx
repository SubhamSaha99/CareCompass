import { useCallback, useEffect, useRef, useState } from 'react'
import { AlertCircle } from 'lucide-react'
import { Outlet, useOutletContext } from 'react-router-dom'

import { TouristDashboardLayout } from '@/components/layout/TouristDashboardLayout'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { ApiError } from '@/services/apiClient'
import { getTouristProfile } from '@/services/touristApi'
import type { Tourist } from '@/types/tourist'

export interface TouristOutletContext {
  tourist: Tourist | null
  touristLoading: boolean
  refreshTourist: () => Promise<void>
  setTourist: (tourist: Tourist) => void
}

export function useTouristProfile(): TouristOutletContext {
  return useOutletContext<TouristOutletContext>()
}

export function TouristDashboardShell() {
  const [tourist, setTourist] = useState<Tourist | null>(null)
  const [touristLoading, setTouristLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const latestRequestId = useRef(0)

  const refreshTourist = useCallback(async () => {
    const requestId = ++latestRequestId.current
    setTouristLoading(true)
    setError(null)
    try {
      const profile = await getTouristProfile()
      if (requestId !== latestRequestId.current) return
      setTourist(profile)
    } catch (err) {
      if (requestId !== latestRequestId.current) return
      const message =
        err instanceof ApiError
          ? err.message
          : 'Could not load your traveler profile.'
      setError(message)
    } finally {
      if (requestId === latestRequestId.current) {
        setTouristLoading(false)
      }
    }
  }, [])

  useEffect(() => {
    void refreshTourist()
    return () => {
      latestRequestId.current += 1
    }
  }, [refreshTourist])

  return (
    <TouristDashboardLayout tourist={tourist}>
      {touristLoading && !tourist ? (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-3">
            {Array.from({ length: 3 }).map((_, idx) => (
              <Skeleton key={idx} className="h-28 rounded-xl" />
            ))}
          </div>
          <Skeleton className="h-64 rounded-xl" />
        </div>
      ) : error && !tourist ? (
        <Alert variant="destructive">
          <AlertCircle className="size-4 shrink-0 mt-0.5" />
          <div className="space-y-3">
            <div>
              <AlertTitle>Unable to Load Traveler Profile</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => void refreshTourist()}
            >
              Retry
            </Button>
          </div>
        </Alert>
      ) : (
        <Outlet
          context={{
            tourist,
            touristLoading,
            refreshTourist,
            setTourist,
          }}
        />
      )}
    </TouristDashboardLayout>
  )
}
