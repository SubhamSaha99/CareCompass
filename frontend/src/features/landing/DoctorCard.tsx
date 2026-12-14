import {
  CheckCircle2,
  GraduationCap,
  Languages,
  MapPin,
  Stethoscope,
} from 'lucide-react'

import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { getStateLabel } from '@/constants/regions'
import { formatConsultationFee, isEnglishSpeaker } from '@/lib/utils'
import type { Doctor } from '@/types/doctor'

export function DoctorCard({ doctor }: { doctor: Doctor }) {
  const speaksEnglish = isEnglishSpeaker(doctor.languages)

  return (
    <Card className="h-full justify-between transition-all hover:border-primary/40 hover:shadow-md py-5">
      <CardContent className="space-y-4 px-5">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-heading text-base font-bold text-foreground">
                {doctor.full_name}
              </h3>
              {speaksEnglish && (
                <Badge variant="success" className="text-[11px]">
                  <CheckCircle2 className="size-3" />
                  English-Speaking
                </Badge>
              )}
            </div>
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <GraduationCap className="size-3.5 shrink-0 text-primary" />
              <span>{doctor.qualifications.join(' • ')}</span>
            </div>
          </div>

          <div className="shrink-0 rounded-lg border border-teal-200 bg-teal-50/70 px-3 py-1.5 text-right">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-teal-700">
              Consult Fee
            </p>
            <p className="font-mono text-sm font-bold text-teal-950">
              {formatConsultationFee(doctor.consultation_fee)}
            </p>
          </div>
        </div>

        <div className="space-y-2.5 text-sm">
          <div className="flex items-start gap-2">
            <Stethoscope className="size-4 shrink-0 text-primary mt-0.5" />
            <div className="flex flex-wrap gap-1.5">
              {doctor.specialties.map((specialty) => (
                <Badge key={specialty} variant="secondary" className="text-xs">
                  {specialty}
                </Badge>
              ))}
            </div>
          </div>

          <div className="flex items-start gap-2">
            <Languages className="size-4 shrink-0 text-primary mt-0.5" />
            <div className="flex flex-wrap gap-1.5">
              {doctor.languages.map((language) => (
                <Badge
                  key={language}
                  variant="outline"
                  className="text-xs font-normal"
                >
                  {language}
                </Badge>
              ))}
            </div>
          </div>
        </div>
      </CardContent>

      <div className="mx-5 flex items-center justify-between border-t border-border/70 pt-3 text-xs text-muted-foreground">
        <div className="flex items-center gap-1.5">
          <MapPin className="size-3.5 text-primary shrink-0" />
          <span>
            {doctor.city}, {getStateLabel(doctor.state)} •{' '}
            <span className="font-mono">{doctor.pincode}</span>
          </span>
        </div>
        <span className="font-medium text-foreground">{doctor.country}</span>
      </div>
    </Card>
  )
}
