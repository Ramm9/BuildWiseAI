import { useState, type ReactNode } from 'react'
import type { DashboardRoute, MessageItem } from '../../types/dashboard'
import type {
  AppearancePreferences,
  Notification,
  UserProfileSettings,
} from '../../types/notifications'
import { getPageTitleForRoute } from './dashboardNav'
import { DashboardSidebar } from './DashboardSidebar'
import { DashboardTopbar } from './DashboardTopbar'

interface DashboardShellProps {
  activeRoute: DashboardRoute
  pageTitleOverride?: string
  onSelectRoute: (route: DashboardRoute) => void
  onNavigatePath: (path: string) => void
  searchQuery: string
  onSearchChange: (value: string) => void
  notifications: Notification[]
  onMarkAllNotificationsRead: () => void
  onMarkNotificationRead: (notificationId: string) => void
  onMarkNotificationUnread: (notificationId: string) => void
  onDeleteNotification: (notificationId: string) => void
  onOpenNotificationTarget: (notification: Notification) => void
  userProfile: UserProfileSettings
  appearance: AppearancePreferences
  messages: MessageItem[]
  children: ReactNode
}

export function DashboardShell({
  activeRoute,
  pageTitleOverride,
  onSelectRoute,
  onNavigatePath,
  searchQuery,
  onSearchChange,
  notifications,
  onMarkAllNotificationsRead,
  onMarkNotificationRead,
  onMarkNotificationUnread,
  onDeleteNotification,
  onOpenNotificationTarget,
  userProfile,
  appearance,
  messages,
  children,
}: DashboardShellProps) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const pageTitle = pageTitleOverride ?? getPageTitleForRoute(activeRoute)
  const unreadCount = notifications.filter(
    (item) => item.readStatus === 'unread',
  ).length

  const isCompact = appearance.density === 'compact'

  return (
    <div
      data-motion={appearance.reducedMotion}
      data-density={appearance.density}
      className={`bg-aurora-landing min-h-screen w-full ${
        isCompact ? 'p-1.5 sm:p-2.5 lg:p-3' : 'p-2 sm:p-4 lg:p-5'
      } lg:h-screen lg:overflow-hidden print:h-auto print:min-h-0 print:overflow-visible print:bg-white print:bg-none print:p-0`}
    >
      {/* Centered White Rounded Application Shell matching Qcomart Reference */}
      <div className="mx-auto flex min-h-[calc(100vh-1rem)] max-w-[1380px] overflow-x-clip rounded-[18px] border border-white/90 bg-white shadow-[0_22px_60px_rgba(24,33,59,0.08),0_6px_24px_rgba(175,197,255,0.28)] sm:min-h-[calc(100vh-2rem)] sm:rounded-[22px] lg:h-full lg:min-h-0 lg:overflow-hidden print:block print:h-auto print:min-h-0 print:max-w-none print:overflow-visible print:rounded-none print:border-0 print:shadow-none">
        <DashboardSidebar
          activeRoute={activeRoute}
          onSelectRoute={onSelectRoute}
          searchQuery={searchQuery}
          onSearchChange={onSearchChange}
          unreadNotifications={unreadCount}
          mobileOpen={mobileOpen}
          onCloseMobile={() => setMobileOpen(false)}
          collapsed={appearance.sidebarCollapsed}
        />

        <div className="flex min-w-0 flex-1 flex-col bg-white lg:h-full lg:min-h-0 print:h-auto print:overflow-visible">
          <DashboardTopbar
            pageTitle={pageTitle}
            onOpenMobileSidebar={() => setMobileOpen(true)}
            onSelectRoute={onSelectRoute}
            onNavigateHome={onNavigatePath}
            notifications={notifications}
            onMarkAllNotificationsRead={onMarkAllNotificationsRead}
            onMarkNotificationRead={onMarkNotificationRead}
            onMarkNotificationUnread={onMarkNotificationUnread}
            onDeleteNotification={onDeleteNotification}
            onOpenNotificationTarget={onOpenNotificationTarget}
            userProfile={userProfile}
            messages={messages}
          />

          <main
            className={`flex-1 bg-[#FAFBFD]/60 ${
              isCompact ? 'p-3 sm:p-3.5 lg:p-4' : 'p-4 sm:p-5 lg:p-6'
            } lg:min-h-0 lg:overflow-y-auto print:overflow-visible print:bg-white print:p-0`}
          >
            {children}
          </main>
        </div>
      </div>
    </div>
  )
}
