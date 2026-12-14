import { CheckCircle2, Clock, ShieldAlert } from 'lucide-react'

import { Badge } from '@/components/ui/badge'

export function ClinicVerificationBadge({ status }: { status?: number }) {
  if (status === 2) {
    return (
      <Badge variant="success">
        <CheckCircle2 className="size-3" />
        Verified Clinic
      </Badge>
    )
  }

  if (status === 3) {
    return (
      <Badge variant="destructive">
        <ShieldAlert className="size-3" />
        Action Required
      </Badge>
    )
  }

  return (
    <Badge variant="warning">
      <Clock className="size-3" />
      Pending Verification
    </Badge>
  )
}
