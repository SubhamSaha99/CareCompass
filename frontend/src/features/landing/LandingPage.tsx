import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Languages,
  MapPin,
  PhoneCall,
  Receipt,
  ShieldCheck,
} from 'lucide-react'
import { Link } from 'react-router-dom'

import { PublicFooter } from '@/components/layout/PublicFooter'
import { PublicNavbar } from '@/components/layout/PublicNavbar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { DoctorSearchSection } from '@/features/landing/DoctorSearchSection'
import { HelplineSection } from '@/features/landing/HelplineSection'

const TRUST_PILLARS = [
  {
    icon: Languages,
    title: 'Verified Language Clarity',
    description:
      'Every doctor profile lists spoken languages—with English-speaking care highlighted upfront so you can explain symptoms clearly.',
  },
  {
    icon: Receipt,
    title: 'Transparent Consultation Costs',
    description:
      'See exact consultation fees before booking or walking in. Built to protect tourists from unexpected out-of-state or foreign pricing.',
  },
  {
    icon: ShieldCheck,
    title: 'Vetted Clinics & Specialists',
    description:
      'Registered clinics publish verified qualifications, specialties, and exact city/pincode coordinates for rapid navigation.',
  },
]

const STEPS = [
  {
    step: '01',
    title: 'Search Your Destination City',
    description:
      'Filter doctors by city, state, pincode, or specialty—and spot English-speaking practitioners in seconds.',
  },
  {
    step: '02',
    title: 'Compare Clear Costs & Languages',
    description:
      'Review upfront consultation fees, medical qualifications, and supported languages before you leave your hotel.',
  },
  {
    step: '03',
    title: 'Visit or Call Tourist Helpline',
    description:
      'Walk in with price certainty, or call our 24/7 tourist assistance desk for live coordination.',
  },
]

export function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <PublicNavbar />

      <main className="flex-1">
        {/* Hero */}
        <section className="relative overflow-hidden border-b border-border bg-gradient-to-b from-teal-50/80 via-white to-background">
          <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
            <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-7 space-y-6">
                <Badge
                  variant="secondary"
                  className="px-3 py-1 text-xs font-semibold text-primary"
                >
                  Built for International Travelers &amp; Inter-State Tourists
                </Badge>

                <h1 className="font-heading text-3xl sm:text-5xl font-extrabold tracking-tight text-foreground leading-[1.12]">
                  Trusted Doctors &amp; Clear Costs in Any Unfamiliar City.
                </h1>

                <p className="max-w-2xl text-base sm:text-lg text-muted-foreground leading-relaxed">
                  Falling ill away from home shouldn&apos;t mean guessing which
                  clinic to trust, worrying about language barriers, or facing
                  surprise bills. CareCompass connects travelers with verified
                  English-speaking doctors, upfront fees, and 24/7 helpline
                  support.
                </p>

                <div className="flex flex-wrap gap-3 pt-1">
                  <Button size="lg" asChild>
                    <a href="#find-doctors">
                      Find Trusted Doctors
                      <ArrowRight className="size-4" />
                    </a>
                  </Button>
                  <Button size="lg" variant="outline" asChild>
                    <a href="#helpline">
                      <PhoneCall className="size-4 text-amber-600" />
                      24/7 Tourist Helpline
                    </a>
                  </Button>
                </div>

                <div className="flex flex-wrap gap-x-6 gap-y-2 pt-2 text-xs sm:text-sm text-muted-foreground">
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="size-4 text-emerald-600" />
                    English-speaking verification
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="size-4 text-emerald-600" />
                    Upfront consultation fee
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="size-4 text-emerald-600" />
                    City &amp; pincode filtering
                  </span>
                </div>
              </div>

              <div className="lg:col-span-5">
                <Card className="border-teal-200/80 bg-white shadow-lg py-6">
                  <CardContent className="space-y-5 px-6">
                    <div className="flex items-center justify-between border-b border-border pb-4">
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-primary">
                          Traveler Readiness Snapshot
                        </p>
                        <p className="font-heading text-lg font-bold text-foreground mt-0.5">
                          What You Know Before You Go
                        </p>
                      </div>
                      <MapPin className="size-6 text-primary" />
                    </div>

                    <div className="space-y-3.5">
                      {TRUST_PILLARS.map((pillar) => {
                        const Icon = pillar.icon
                        return (
                          <div
                            key={pillar.title}
                            className="flex items-start gap-3 rounded-xl bg-muted/50 p-3.5"
                          >
                            <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                              <Icon className="size-4" />
                            </div>
                            <div>
                              <h3 className="text-sm font-semibold text-foreground">
                                {pillar.title}
                              </h3>
                              <p className="text-xs text-muted-foreground leading-relaxed mt-0.5">
                                {pillar.description}
                              </p>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </section>

        {/* Live Tourist Doctor Search */}
        <DoctorSearchSection />

        {/* Dedicated Tourist Helpline */}
        <HelplineSection />

        {/* How It Works */}
        <section id="how-it-works" className="py-16 sm:py-20 bg-white border-b border-border">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-10">
            <div className="max-w-2xl space-y-2">
              <p className="text-xs font-semibold uppercase tracking-widest text-primary">
                How CareCompass Works
              </p>
              <h2 className="font-heading text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
                From Uncertainty to Verified Care in Three Steps
              </h2>
            </div>

            <div className="grid gap-6 md:grid-cols-3">
              {STEPS.map((item) => (
                <Card key={item.step} className="py-6">
                  <CardContent className="space-y-3 px-6">
                    <span className="inline-flex size-10 items-center justify-center rounded-xl bg-secondary font-mono text-sm font-bold text-primary">
                      {item.step}
                    </span>
                    <h3 className="font-heading text-lg font-semibold text-foreground">
                      {item.title}
                    </h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {item.description}
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Clinic Partner CTA */}
        <section className="py-16 bg-background">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="rounded-2xl border border-teal-200 bg-gradient-to-r from-teal-50 via-white to-emerald-50/70 p-6 sm:p-10 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
              <div className="space-y-2 max-w-2xl">
                <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-primary">
                  <Building2 className="size-4" />
                  For Hospitals &amp; Clinics
                </div>
                <h2 className="font-heading text-2xl sm:text-3xl font-bold text-foreground">
                  Serve International &amp; Out-of-State Patients With Clarity
                </h2>
                <p className="text-sm sm:text-base text-muted-foreground">
                  Register your clinic in minutes, publish verified
                  English-speaking and multilingual doctors with transparent
                  consultation fees, and manage your roster from one dashboard.
                </p>
              </div>
              <div className="flex flex-wrap gap-3 shrink-0">
                <Button variant="outline" size="lg" asChild>
                  <Link to="/signin">Clinic Sign In</Link>
                </Button>
                <Button size="lg" asChild>
                  <Link to="/register">
                    Register Your Clinic
                    <ArrowRight className="size-4" />
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  )
}
