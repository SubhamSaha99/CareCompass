import { useMemo } from 'react'
import {
  ArrowRight,
  CheckCircle2,
  Circle,
  Globe2,
  Mail,
  MapPin,
  Phone,
  PhoneCall,
  Stethoscope,
  UserCheck,
} from 'lucide-react'
import { Link } from 'react-router-dom'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { TOURIST_HELPLINE_CHANNELS } from '@/constants/helpline'
import { getStateLabel } from '@/constants/regions'
import { useTouristProfile } from '@/features/tourist/TouristDashboardShell'
import { formatShortDate } from '@/lib/utils'

export function TouristOverviewPage() {
  const { tourist } = useTouristProfile()

  const hasAddress = Boolean(
    tourist?.address?.street &&
      tourist?.address?.city &&
      tourist?.address?.state > 0 &&
      tourist?.address?.country &&
      tourist?.address?.postal_code > 0,
  )

  const checklist = useMemo(
    () => [
      {
        label: 'Traveler account & email verified',
        done: Boolean(tourist?.email),
        to: '/tourist/dashboard/profile',
      },
      {
        label: 'Contact mobile number saved',
        done: Boolean(tourist?.phone),
        to: '/tourist/dashboard/profile',
      },
      {
        label: 'Home or local stay address configured',
        done: hasAddress,
        to: '/tourist/dashboard/profile',
      },
    ],
    [tourist?.email, tourist?.phone, hasAddress],
  )

  const completedSteps = checklist.filter((item) => item.done).length

  return (
    <div className="space-y-6">
      {/* Top welcome banner */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="font-heading text-2xl font-bold tracking-tight text-foreground">
              Traveler Overview
            </h2>
            <Badge variant={completedSteps === checklist.length ? 'success' : 'secondary'}>
              {completedSteps === checklist.length
                ? 'Profile Complete'
                : `${completedSteps}/${checklist.length} Ready`}
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground">
            Manage your contact details, browse verified doctors with upfront
            fees, and reach 24/7 tourist medical helplines.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Button variant="outline" asChild>
            <Link to="/tourist/dashboard/profile">Edit Profile</Link>
          </Button>
          <Button asChild>
            <Link to="/tourist/dashboard/doctors">
              Find a Doctor
              <ArrowRight className="size-4" />
            </Link>
          </Button>
        </div>
      </div>

      {/* Quick KPI row */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="py-5">
          <CardContent className="px-5 flex items-start justify-between">
            <div className="space-y-1">
              <p className="text-xs font-medium text-muted-foreground">
                Profile Readiness
              </p>
              <p className="font-heading text-2xl font-bold text-foreground">
                {completedSteps}/{checklist.length}
              </p>
              <p className="text-xs text-muted-foreground">
                Essential traveler details saved
              </p>
            </div>
            <div className="flex size-10 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
              <UserCheck className="size-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="py-5">
          <CardContent className="px-5 flex items-start justify-between">
            <div className="space-y-1">
              <p className="text-xs font-medium text-muted-foreground">
                Saved Region
              </p>
              <p className="font-heading text-lg font-bold text-foreground line-clamp-1">
                {tourist?.address?.city || 'Not set'}
              </p>
              <p className="text-xs text-muted-foreground line-clamp-1">
                {tourist?.address?.state
                  ? getStateLabel(tourist.address.state)
                  : 'Add address in My Profile'}
              </p>
            </div>
            <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <MapPin className="size-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="py-5">
          <CardContent className="px-5 flex items-start justify-between">
            <div className="space-y-1">
              <p className="text-xs font-medium text-muted-foreground">
                Doctor Directory
              </p>
              <p className="font-heading text-lg font-bold text-foreground">
                Live Search
              </p>
              <Link
                to="/tourist/dashboard/doctors"
                className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
              >
                Browse English-speaking doctors
                <ArrowRight className="size-3" />
              </Link>
            </div>
            <div className="flex size-10 items-center justify-center rounded-lg bg-teal-50 text-teal-700">
              <Stethoscope className="size-5" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Checklist + Profile Snapshot */}
      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-5 py-6">
          <CardHeader className="px-6">
            <CardTitle>Traveler Readiness Checklist</CardTitle>
            <CardDescription>
              Keep your profile complete so care coordinators can reach you
              quickly when needed.
            </CardDescription>
          </CardHeader>
          <CardContent className="px-6 space-y-2.5">
            {checklist.map((item) => (
              <Link
                key={item.label}
                to={item.to}
                className="flex items-center justify-between gap-3 rounded-lg border border-border/80 bg-background px-3.5 py-2.5 text-sm transition-colors hover:border-primary/40 hover:bg-muted/40"
              >
                <div className="flex items-center gap-2.5">
                  {item.done ? (
                    <CheckCircle2 className="size-4 text-emerald-600 shrink-0" />
                  ) : (
                    <Circle className="size-4 text-muted-foreground shrink-0" />
                  )}
                  <span
                    className={
                      item.done
                        ? 'text-muted-foreground line-through'
                        : 'font-medium text-foreground'
                    }
                  >
                    {item.label}
                  </span>
                </div>
                {!item.done && (
                  <span className="text-xs font-semibold text-primary shrink-0">
                    Complete
                  </span>
                )}
              </Link>
            ))}
          </CardContent>
        </Card>

        <Card className="lg:col-span-7 py-6">
          <CardHeader className="px-6">
            <CardTitle>Profile Summary</CardTitle>
            <CardDescription>
              Member since {formatShortDate(tourist?.created_at)} • Last updated{' '}
              {formatShortDate(tourist?.updated_at)}
            </CardDescription>
          </CardHeader>
          <CardContent className="px-6 space-y-4 text-sm">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-lg bg-muted/40 p-3 space-y-1">
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Mail className="size-3.5 text-primary" />
                  <span>Account Email</span>
                </div>
                <p className="font-medium text-foreground truncate">
                  {tourist?.email || 'Not provided'}
                </p>
              </div>
              <div className="rounded-lg bg-muted/40 p-3 space-y-1">
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Phone className="size-3.5 text-primary" />
                  <span>Mobile Number</span>
                </div>
                <p className="font-medium text-foreground">
                  {tourist?.phone || 'Not provided'}
                </p>
              </div>
            </div>

            <div className="rounded-lg bg-muted/40 p-3 space-y-1">
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <MapPin className="size-3.5 text-primary" />
                <span>Saved Address</span>
              </div>
              {hasAddress && tourist ? (
                <p className="font-medium text-foreground">
                  {tourist.address.street}, {tourist.address.city},{' '}
                  {getStateLabel(tourist.address.state)},{' '}
                  {tourist.address.country} —{' '}
                  <span className="font-mono">{tourist.address.postal_code}</span>
                </p>
              ) : (
                <p className="text-muted-foreground italic">
                  Address not saved yet. Add your home or stay address in My
                  Profile.
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 24/7 Helpline quick access */}
      <Card className="py-6 border-teal-900/15 bg-linear-to-br from-teal-950 via-teal-900 to-slate-900 text-white">
        <CardHeader className="px-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <CardTitle className="text-white">
                24/7 Tourist Medical Helplines
              </CardTitle>
              <CardDescription className="text-teal-100/80">
                Immediate multilingual guidance to verified doctors and upfront
                consultation fee confirmation.
              </CardDescription>
            </div>
            <Badge className="bg-amber-500/20 text-amber-200 border border-amber-400/30">
              Always Available
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="px-6 grid gap-4 md:grid-cols-3">
          {TOURIST_HELPLINE_CHANNELS.map((channel) => (
            <div
              key={channel.title}
              className="rounded-xl border border-white/15 bg-white/10 p-4 space-y-2.5 backdrop-blur-xs"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-emerald-200">
                  {channel.availability}
                </span>
                <Globe2 className="size-4 text-teal-200" />
              </div>
              <p className="font-heading text-sm font-semibold text-white">
                {channel.title}
              </p>
              <a
                href={`tel:${channel.number.replace(/[^+\d]/g, '')}`}
                className="inline-flex items-center gap-1.5 rounded-md bg-white px-2.5 py-1.5 font-mono text-xs font-bold text-teal-950 transition-colors hover:bg-amber-50"
              >
                <PhoneCall className="size-3.5 text-teal-700" />
                {channel.number}
              </a>
              <p className="text-xs text-teal-100/80 leading-relaxed">
                {channel.languages}
              </p>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  )
}
