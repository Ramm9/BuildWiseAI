import { Menu, X } from 'lucide-react'
import { useState } from 'react'
import { BuildWiseLogo } from './BuildWiseLogo'
import { MobileNavigation } from './MobileNavigation'

const NAV_LINKS = [
  { label: 'Platform', href: '#platform' },
  { label: 'Solutions', href: '#features' },
  { label: 'Resources', href: '#ai-capabilities' },
  { label: 'About', href: '#how-it-works' },
]

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <header className="pointer-events-none sticky top-0 z-50 px-4 pt-3 sm:px-6 lg:px-8">
      <div className="pointer-events-auto relative mx-auto flex h-14 max-w-6xl items-center justify-between overflow-hidden rounded-[15px] border border-white/85 bg-gradient-to-r from-white/70 via-white/55 to-[#F0F4FF]/70 px-4 shadow-[0_12px_34px_rgba(24,33,59,0.06),0_4px_16px_rgba(175,197,255,0.24),inset_0_1px_1px_rgba(255,255,255,0.95)] ring-1 ring-[#AFC5FF]/35 backdrop-blur-xl backdrop-saturate-150 transition-all duration-300 sm:px-6">
        {/* Specular top glass highlight */}
        <div
          className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-white to-transparent"
          aria-hidden="true"
        />

        <BuildWiseLogo />

        <nav className="hidden items-center gap-4 md:flex lg:gap-6" aria-label="Primary">
          {NAV_LINKS.map((link) => (
            <a
              key={link.label}
              href={link.href}
              className="rounded-lg px-2.5 py-1.5 text-sm font-medium text-[#18213B] transition-all duration-200 hover:bg-white/60 hover:text-[#215DE9] focus:outline-none focus-visible:text-[#215DE9]"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-2.5 md:flex">
          <a
            href="/login"
            className="rounded-xl border border-[#E7ECF3] bg-white/70 px-4 py-1.5 text-sm font-medium text-[#18213B] shadow-[0_2px_8px_rgba(24,33,59,0.04),inset_0_1px_0_rgba(255,255,255,0.9)] backdrop-blur-md transition-all duration-200 hover:border-[#AFC5FF] hover:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#215DE9]"
          >
            Login
          </a>
          <a
            href="/register"
            className="rounded-xl bg-[#215DE9] px-4 py-1.5 text-sm font-medium text-white shadow-sm shadow-[#215DE9]/30 transition-all duration-200 hover:bg-[#1A4BC4] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#215DE9] focus-visible:ring-offset-2"
          >
            Get Started
          </a>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-controls="mobile-nav-menu"
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#E7ECF3] bg-white/70 text-[#18213B] shadow-[inset_0_1px_0_rgba(255,255,255,0.9)] backdrop-blur-md transition-colors hover:bg-white md:hidden focus:outline-none focus-visible:ring-2 focus-visible:ring-[#215DE9]"
        >
          {mobileOpen ? <X className="h-4.5 w-4.5" /> : <Menu className="h-4.5 w-4.5" />}
        </button>
      </div>

      <MobileNavigation
        isOpen={mobileOpen}
        links={NAV_LINKS}
        onClose={() => setMobileOpen(false)}
      />
    </header>
  )
}
