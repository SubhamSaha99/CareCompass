import { Compass, PhoneCall, ShieldCheck } from 'lucide-react'
import { Link } from 'react-router-dom'

const CURRENT_YEAR = new Date().getFullYear()

export function PublicFooter() {
  return (
    <footer className="border-t border-border bg-slate-950 text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="space-y-3 md:col-span-2">
            <div className="flex items-center gap-2.5">
              <div className="flex size-8 items-center justify-center rounded-lg bg-primary text-white">
                <Compass className="size-4" />
              </div>
              <span className="font-heading text-lg font-bold text-white">
                CareCompass
              </span>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-slate-400">
              Helping international travelers and inter-state tourists find
              verified, English-speaking doctors with transparent consultation
              costs and 24/7 medical assistance helplines.
            </p>
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-300">
              <ShieldCheck className="size-3.5" />
              Upfront Consultation Fee Transparency
            </div>
          </div>

          <div className="space-y-3">
            <h4 className="text-sm font-semibold text-white">For Travelers</h4>
            <ul className="space-y-2 text-sm text-slate-400">
              <li>
                <Link to="/tourist/signup" className="hover:text-white transition-colors">
                  Create Traveler Account
                </Link>
              </li>
              <li>
                <Link to="/tourist/signin" className="hover:text-white transition-colors">
                  Traveler Sign In
                </Link>
              </li>
              <li>
                <a href="/#find-doctors" className="hover:text-white transition-colors">
                  Search Doctors
                </a>
              </li>
              <li>
                <a href="/#helpline" className="hover:text-white transition-colors">
                  Tourist Medical Helpline
                </a>
              </li>
              <li>
                <a href="/#how-it-works" className="hover:text-white transition-colors">
                  How Verification Works
                </a>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h4 className="text-sm font-semibold text-white">For Clinics</h4>
            <ul className="space-y-2 text-sm text-slate-400">
              <li>
                <Link to="/register" className="hover:text-white transition-colors">
                  Register Clinic / Hospital
                </Link>
              </li>
              <li>
                <Link to="/signin" className="hover:text-white transition-colors">
                  Clinic Sign In
                </Link>
              </li>
              <li className="flex items-center gap-1.5 text-amber-300 pt-1">
                <PhoneCall className="size-3.5" />
                <span>Helpline: +1-800-555-CARE</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-slate-800 pt-6 text-xs text-slate-500 sm:flex-row">
          <p>© {CURRENT_YEAR} CareCompass. All rights reserved.</p>
          <p>Trusted care across borders &amp; states.</p>
        </div>
      </div>
    </footer>
  )
}
