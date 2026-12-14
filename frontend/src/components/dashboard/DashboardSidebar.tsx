import { Search, X } from 'lucide-react'
import { memo, useEffect, useRef } from 'react'
import type { DashboardRoute } from '../../types/dashboard'
import { BuildWiseLogo } from '../landing/BuildWiseLogo'
import {
  SIDEBAR_BOTTOM_ITEMS,
  SIDEBAR_SECTIONS,
  type SidebarNavItem,
} from './dashboardNav'

interface DashboardSidebarProps {
  activeRoute: DashboardRoute
  onSelectRoute: (route: DashboardRoute) => void
  searchQuery: string
  onSearchChange: (value: string) => void
  unreadNotifications: number
  mobileOpen: boolean
  onCloseMobile: () => void
  collapsed?: boolean
}

export const DashboardSidebar = memo(function DashboardSidebar({
  activeRoute,
  onSelectRoute,
  searchQuery,
  onSearchChange,
  unreadNotifications,
  mobileOpen,
  onCloseMobile,
  collapsed = false,
}: DashboardSidebarProps) {
  const desktopSearchRef = useRef<HTMLInputElement | null>(null)

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        desktopSearchRef.current?.focus()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  const handleNavClick = (route: DashboardRoute) => {
    onSelectRoute(route)
    onCloseMobile()
  }

  const renderNavItem = (item: SidebarNavItem, isIconRail: boolean) => {
    const Icon = item.icon
    const isActive = activeRoute === item.path
    const showBadge = item.path === '/app/notifications' && unreadNotifications > 0

    return (
      <button
        key={item.path}
        type="button"
        onClick={() => handleNavClick(item.path)}
        title={isIconRail ? item.label : undefined}
        aria-label={isIconRail ? item.label : undefined}
        aria-current={isActive ? 'page' : undefined}
        className={`relative flex w-full cursor-pointer items-center ${
          isIconRail ? 'justify-center px-2 py-2.5' : 'justify-between gap-2.5 px-3 py-2'
        } rounded-[10px] text-left text-[13px] transition-colors duration-150 ${
          isActive
            ? 'bg-[#F0F4FF] font-semibold text-[#215DE9]'
            : 'font-medium text-[#64748B] hover:bg-[#F7F9FF] hover:text-[#18213B]'
        }`}
      >
        <span className="flex min-w-0 items-center gap-2.5">
          <Icon
            className={`h-4 w-4 shrink-0 ${
              isActive ? 'text-[#215DE9]' : 'text-[#64748B]'
            }`}
          />
          {!isIconRail && <span className="truncate">{item.label}</span>}
        </span>
        {showBadge &&
          (isIconRail ? (
            <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-[#EF4444]" />
          ) : (
            <span className="inline-flex h-4 min-w-[18px] items-center justify-center rounded-full bg-[#EF4444] px-1.5 text-[10px] font-semibold text-white">
              {unreadNotifications}
            </span>
          ))}
      </button>
    )
  }

  const renderSidebarBody = (isDesktop: boolean) => {
    const isIconRail = isDesktop && collapsed
    return (
      <div
        className={`flex h-full flex-col justify-between bg-white py-5 ${
          isIconRail ? 'px-2.5' : 'px-4'
        }`}
      >
        <div>
          <div
            className={`flex items-center ${
              isIconRail ? 'justify-center' : 'justify-between gap-2 px-1'
            }`}
          >
            <BuildWiseLogo hideText={isIconRail} />
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close sidebar"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#E7ECF3] text-[#64748B] hover:bg-[#F7F9FF] hover:text-[#18213B] lg:hidden"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {!isIconRail && (
            <div className="relative mt-4">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#64748B]"
                aria-hidden="true"
              />
              <input
                ref={isDesktop ? desktopSearchRef : undefined}
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search here..."
                aria-label="Search projects or modules"
                className="w-full rounded-[10px] border border-[#E7ECF3] bg-[#F7F9FF] py-2 pl-8 pr-10 text-xs text-[#18213B] placeholder:text-[#64748B] focus:border-[#215DE9] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#215DE9]/15"
              />
              <kbd className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 rounded border border-[#E7ECF3] bg-white px-1.5 py-0.5 text-[10px] font-medium text-[#64748B]">
                ⌘K
              </kbd>
            </div>
          )}

          {/* Grouped Navigation */}
          <nav aria-label="Dashboard navigation" className="mt-5 space-y-4">
            {SIDEBAR_SECTIONS.map((section) => (
              <div key={section.heading}>
                {!isIconRail && (
                  <p className="mb-1.5 px-3 text-[10px] font-semibold uppercase tracking-wider text-[#94A3B8]">
                    {section.heading}
                  </p>
                )}
                <div className="space-y-0.5">
                  {section.items.map((item) => renderNavItem(item, isIconRail))}
                </div>
              </div>
            ))}
          </nav>
        </div>

        {/* Bottom Navigation */}
        <div className="mt-6 border-t border-[#E7ECF3] pt-3">
          <div className="space-y-0.5">
            {SIDEBAR_BOTTOM_ITEMS.map((item) => renderNavItem(item, isIconRail))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <>
      {/* Fixed desktop sidebar inside viewport-height application shell */}
      <aside
        className={`hidden shrink-0 border-r border-[#E7ECF3] bg-white lg:block lg:h-full lg:overflow-y-auto print:hidden ${
          collapsed ? 'lg:w-[76px]' : 'w-[228px] xl:w-[244px]'
        }`}
      >
        {renderSidebarBody(true)}
      </aside>

      {/* Responsive mobile/tablet drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden print:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
        >
          <div
            className="fixed inset-0 bg-[#18213B]/30"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 h-full w-[260px] max-w-[82vw] overflow-y-auto border-r border-[#E7ECF3] bg-white shadow-2xl">
            {renderSidebarBody(false)}
          </aside>
        </div>
      )}
    </>
  )
})
