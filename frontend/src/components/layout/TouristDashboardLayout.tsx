import { useState, type ReactNode } from 'react'
import {
  Compass,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Menu,
  PhoneCall,
  Stethoscope,
  User,
  X,
} from 'lucide-react'
import { Link, NavLink, useNavigate } from 'react-router-dom'

import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { useAuth } from '@/features/auth/AuthContext'
import { cn } from '@/lib/utils'
import type { Tourist } from '@/types/tourist'

interface TouristDashboardLayoutProps {
  tourist: Tourist | null
  children: ReactNode
}

const NAV_ITEMS = [
  { to: '/tourist/dashboard', label: 'Overview', icon: LayoutDashboard, end: true },
  {
    to: '/tourist/dashboard/doctors',
    label: 'Find Doctors',
    icon: Stethoscope,
    end: false,
  },
  {
    to: '/tourist/dashboard/profile',
    label: 'My Profile',
    icon: User,
    end: false,
  },
]

export function TouristDashboardLayout({
  tourist,
  children,
}: TouristDashboardLayoutProps) {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const displayName = tourist?.full_name || user?.username || 'Traveler'

  const handleSignOut = async () => {
    await signOut()
    navigate('/tourist/signin')
  }

  const sidebarContent = (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center gap-2.5 px-5 border-b border-border">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Compass className="size-4" />
          </div>
          <div className="flex flex-col">
            <span className="font-heading text-base font-bold leading-none">
              CareCompass
            </span>
            <span className="text-[10px] font-medium text-muted-foreground tracking-wider">
              TRAVELER PORTAL
            </span>
          </div>
        </Link>
      </div>

      <div className="p-4">
        <div className="rounded-xl border border-border bg-muted/40 p-3.5 space-y-1">
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
            Signed In As
          </p>
          <p className="font-heading text-sm font-semibold text-foreground line-clamp-1">
            {displayName}
          </p>
          <p className="text-xs text-muted-foreground truncate">
            {tourist?.email || user?.email || 'Verified Traveler'}
          </p>
        </div>
      </div>

      <nav className="flex-1 space-y-1 px-3 py-2">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-primary text-primary-foreground shadow-xs'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                )
              }
            >
              <Icon className="size-4 shrink-0" />
              <span>{item.label}</span>
            </NavLink>
          )
        })}
      </nav>

      <div className="mt-auto p-4 space-y-3">
        <Separator />
        <div className="px-1">
          <p className="text-xs font-medium text-foreground truncate">
            {tourist?.email || user?.email || 'Traveler Account'}
          </p>
          <p className="text-[11px] text-muted-foreground">
            Authenticated Session
          </p>
        </div>
        <div className="flex flex-col gap-2">
          <Button variant="outline" size="sm" asChild className="w-full justify-start">
            <Link to="/">
              <ExternalLink className="size-3.5" />
              Public Directory
            </Link>
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => void handleSignOut()}
            className="w-full justify-start text-red-600 hover:bg-red-50 hover:text-red-700"
          >
            <LogOut className="size-3.5" />
            Sign Out
          </Button>
        </div>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-background flex">
      <aside className="hidden lg:block w-64 shrink-0 border-r border-border bg-card">
        <div className="sticky top-0 h-screen">{sidebarContent}</div>
      </aside>

      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/50"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="fixed inset-y-0 left-0 w-72 bg-card border-r border-border shadow-xl z-10">
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="absolute right-3 top-4 rounded-md p-1.5 text-muted-foreground hover:bg-muted cursor-pointer"
              aria-label="Close sidebar"
            >
              <X className="size-4" />
            </button>
            {sidebarContent}
          </aside>
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border bg-card/90 backdrop-blur-md px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden rounded-lg p-2 text-muted-foreground hover:bg-muted cursor-pointer"
              aria-label="Open navigation"
            >
              <Menu className="size-5" />
            </button>
            <div>
              <h1 className="font-heading text-base sm:text-lg font-semibold text-foreground leading-tight">
                {tourist?.full_name
                  ? `Welcome, ${tourist.full_name}`
                  : 'Traveler Dashboard'}
              </h1>
              <p className="hidden sm:block text-xs text-muted-foreground">
                Search verified doctors, review transparent fees, and keep your
                contact profile updated
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Button variant="outline" size="sm" asChild className="hidden sm:inline-flex">
              <Link to="/#helpline">
                <PhoneCall className="size-3.5 text-amber-600" />
                24/7 Helpline
              </Link>
            </Button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  )
}
