interface NavLink {
  label: string
  href: string
}

interface MobileNavigationProps {
  isOpen: boolean
  links: NavLink[]
  onClose: () => void
}

export function MobileNavigation({
  isOpen,
  links,
  onClose,
}: MobileNavigationProps) {
  if (!isOpen) return null

  return (
    <div
      id="mobile-nav-menu"
      className="pointer-events-auto mx-auto mt-2 max-w-6xl rounded-[15px] border border-white/85 bg-gradient-to-b from-white/75 to-[#F0F4FF]/80 px-4 pb-5 pt-3 shadow-[0_16px_40px_rgba(24,33,59,0.09),inset_0_1px_1px_rgba(255,255,255,0.95)] ring-1 ring-[#AFC5FF]/35 backdrop-blur-xl backdrop-saturate-150 md:hidden"
    >
      <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
        {links.map((link) => (
          <a
            key={link.label}
            href={link.href}
            onClick={onClose}
            className="rounded-xl px-3 py-2.5 text-sm font-medium text-[#18213B] transition-colors hover:bg-white/70 hover:text-[#215DE9]"
          >
            {link.label}
          </a>
        ))}
      </nav>

      <div className="mt-3 flex flex-col gap-2 border-t border-[#E7ECF3] pt-3">
        <a
          href="/login"
          onClick={onClose}
          className="flex items-center justify-center rounded-xl border border-[#E7ECF3] bg-white/80 px-4 py-2.5 text-sm font-medium text-[#18213B] backdrop-blur-md transition-colors hover:bg-white"
        >
          Login
        </a>
        <a
          href="/register"
          onClick={onClose}
          className="flex items-center justify-center rounded-xl bg-[#215DE9] px-4 py-2.5 text-sm font-medium text-white shadow-xs shadow-[#215DE9]/25 transition-colors hover:bg-[#1A4BC4]"
        >
          Get Started
        </a>
      </div>
    </div>
  )
}
