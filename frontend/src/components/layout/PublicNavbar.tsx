import { Compass, Menu, PhoneCall, X } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'

import { Button } from '@/components/ui/button'
import { getDashboardPathForRole, useAuth } from '@/features/auth/AuthContext'

export function PublicNavbar() {
  const { isAuthenticated, role } = useAuth()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const dashboardPath = getDashboardPathForRole(role)
  const dashboardLabel = role === 'tourist' ? 'My Dashboard' : 'Clinic Dashboard'

  return (
    <header className="sticky top-0 z-40 border-b border-border/80 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-xs transition-transform group-hover:scale-105">
            <Compass className="size-5" />
          </div>
          <div className="flex flex-col">
            <span className="font-heading text-lg font-bold tracking-tight text-foreground leading-none">
              CareCompass
            </span>
            <span className="text-[11px] font-medium text-muted-foreground tracking-wide">
              TOURIST HEALTHCARE
            </span>
          </div>
        </Link>

        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-muted-foreground">
          <a
            href="/#find-doctors"
            className="transition-colors hover:text-primary"
          >
            Find Doctors
          </a>
          <a
            href="/#helpline"
            className="flex items-center gap-1.5 transition-colors hover:text-primary"
          >
            <PhoneCall className="size-3.5 text-amber-600" />
            24/7 Helpline
          </a>
          <a
            href="/#how-it-works"
            className="transition-colors hover:text-primary"
          >
            How It Works
          </a>
        </nav>

        <div className="hidden md:flex items-center gap-3">
          {isAuthenticated ? (
            <Button asChild>
              <Link to={dashboardPath}>{dashboardLabel}</Link>
            </Button>
          ) : (
            <>
              <Button variant="ghost" size="sm" asChild className="text-muted-foreground">
                <Link to="/signin">For Clinics</Link>
              </Button>
              <Button variant="ghost" asChild>
                <Link to="/tourist/signin">Traveler Sign In</Link>
              </Button>
              <Button asChild>
                <Link to="/tourist/signup">Traveler Sign Up</Link>
              </Button>
            </>
          )}
        </div>

        <button
          type="button"
          className="md:hidden rounded-lg p-2 text-muted-foreground hover:bg-muted cursor-pointer"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          aria-label="Toggle navigation menu"
        >
          {mobileMenuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </div>

      {mobileMenuOpen && (
        <div className="md:hidden border-t border-border bg-white px-4 py-4 space-y-3">
          <div className="flex flex-col gap-2 text-sm font-medium">
            <a
              href="/#find-doctors"
              className="rounded-md px-3 py-2 text-muted-foreground hover:bg-muted hover:text-foreground"
              onClick={() => setMobileMenuOpen(false)}
            >
              Find Doctors
            </a>
            <a
              href="/#helpline"
              className="rounded-md px-3 py-2 text-muted-foreground hover:bg-muted hover:text-foreground"
              onClick={() => setMobileMenuOpen(false)}
            >
              24/7 Helpline
            </a>
            <a
              href="/#how-it-works"
              className="rounded-md px-3 py-2 text-muted-foreground hover:bg-muted hover:text-foreground"
              onClick={() => setMobileMenuOpen(false)}
            >
              How It Works
            </a>
          </div>
          <div className="flex flex-col gap-2 pt-2 border-t border-border">
            {isAuthenticated ? (
              <Button asChild className="w-full">
                <Link to={dashboardPath}>{dashboardLabel}</Link>
              </Button>
            ) : (
              <>
                <Button asChild className="w-full">
                  <Link to="/tourist/signup">Traveler Sign Up</Link>
                </Button>
                <Button variant="outline" asChild className="w-full">
                  <Link to="/tourist/signin">Traveler Sign In</Link>
                </Button>
                <Button variant="ghost" size="sm" asChild className="w-full text-muted-foreground">
                  <Link to="/signin">For Clinics</Link>
                </Button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  )
}
