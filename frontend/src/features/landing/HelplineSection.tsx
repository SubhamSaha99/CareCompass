import { Globe2, Headphones, PhoneCall, ShieldCheck } from 'lucide-react'

import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { TOURIST_HELPLINE_CHANNELS } from '@/constants/helpline'

export function HelplineSection() {
  return (
    <section
      id="helpline"
      className="border-y border-border bg-gradient-to-br from-teal-950 via-teal-900 to-slate-900 py-16 sm:py-20 text-white"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-3 max-w-2xl">
            <Badge className="bg-amber-500/20 text-amber-200 border border-amber-400/30 hover:bg-amber-500/20">
              <Headphones className="size-3.5" />
              Dedicated Tourist Medical Assistance
            </Badge>
            <h2 className="font-heading text-2xl sm:text-3xl font-bold tracking-tight text-white">
              Need Immediate Help Navigating Care in an Unfamiliar City?
            </h2>
            <p className="text-sm sm:text-base text-teal-100/85 leading-relaxed">
              Our multilingual tourist assistance helplines connect
              international visitors and out-of-state travelers directly with
              verified English-speaking clinics and confirm expected treatment
              costs before arrival.
            </p>
          </div>

          <div className="flex items-center gap-3 rounded-xl border border-white/15 bg-white/10 px-4 py-3 text-sm backdrop-blur-xs">
            <ShieldCheck className="size-5 text-emerald-300 shrink-0" />
            <div>
              <p className="font-semibold text-white">Pre-Visit Fee Confirmation</p>
              <p className="text-xs text-teal-100/80">
                No surprise tourist markups or hidden triage fees
              </p>
            </div>
          </div>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {TOURIST_HELPLINE_CHANNELS.map((channel) => (
            <Card
              key={channel.title}
              className="border-white/15 bg-white/10 text-white backdrop-blur-xs py-5"
            >
              <CardHeader className="px-5">
                <div className="flex items-center justify-between gap-2">
                  <Badge className="bg-emerald-500/20 text-emerald-200 border-emerald-400/30">
                    {channel.availability}
                  </Badge>
                  <Globe2 className="size-4 text-teal-200" />
                </div>
                <CardTitle className="text-lg text-white pt-1">
                  {channel.title}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 px-5">
                <a
                  href={`tel:${channel.number.replace(/[^+\d]/g, '')}`}
                  className="inline-flex items-center gap-2 rounded-lg bg-white px-3.5 py-2 font-mono text-sm font-bold text-teal-950 transition-colors hover:bg-amber-50"
                >
                  <PhoneCall className="size-4 text-teal-700" />
                  {channel.number}
                </a>
                <p className="text-xs font-medium text-amber-200">
                  Languages: {channel.languages}
                </p>
                <p className="text-sm leading-relaxed text-teal-100/85">
                  {channel.description}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}
