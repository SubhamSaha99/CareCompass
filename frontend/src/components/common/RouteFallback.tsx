import { Loader2 } from 'lucide-react'

interface RouteFallbackProps {
  compact?: boolean
}

/** Fallback UI displayed while a lazy-loaded route chunk is loading. */
export function RouteFallback({ compact = false }: RouteFallbackProps) {
  return (
    <div
      className={
        compact
          ? 'flex min-h-[40vh] w-full items-center justify-center'
          : 'flex min-h-screen w-full items-center justify-center bg-background'
      }
      role="status"
      aria-live="polite"
    >
      <div className="flex items-center gap-2.5 text-sm font-medium text-muted-foreground">
        <Loader2 className="size-5 animate-spin text-primary" />
        <span>Loading...</span>
      </div>
    </div>
  )
}
