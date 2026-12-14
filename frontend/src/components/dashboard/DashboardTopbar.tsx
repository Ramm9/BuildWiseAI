import {
  Bell,
  ChevronDown,
  LogOut,
  Mail,
  MailOpen,
  Menu,
  MessageSquare,
  Settings,
  Trash2,
  User,
} from 'lucide-react'
import { memo, useEffect, useRef, useState } from 'react'
import type { DashboardRoute, MessageItem } from '../../types/dashboard'
import type {
  Notification,
  UserProfileSettings,
} from '../../types/notifications'
import { NOTIFICATION_TYPE_META } from '../notifications/notificationUtils'
import { TeamAvatar } from '../team/TeamAvatar'

interface DashboardTopbarProps {
  pageTitle: string
  onOpenMobileSidebar: () => void
  onSelectRoute: (route: DashboardRoute) => void
  onNavigateHome: (path: string) => void
  notifications: Notification[]
  onMarkAllNotificationsRead: () => void
  onMarkNotificationRead: (notificationId: string) => void
  onMarkNotificationUnread: (notificationId: string) => void
  onDeleteNotification: (notificationId: string) => void
  onOpenNotificationTarget: (notification: Notification) => void
  userProfile: UserProfileSettings
  messages: MessageItem[]
}

type OpenPopover = 'messages' | 'notifications' | 'profile' | null

export const DashboardTopbar = memo(function DashboardTopbar({
  pageTitle,
  onOpenMobileSidebar,
  onSelectRoute,
  onNavigateHome,
  notifications,
  onMarkAllNotificationsRead,
  onMarkNotificationRead,
  onMarkNotificationUnread,
  onDeleteNotification,
  onOpenNotificationTarget,
  userProfile,
  messages,
}: DashboardTopbarProps) {
  const [openPopover, setOpenPopover] = useState<OpenPopover>(null)
  const controlsRef = useRef<HTMLDivElement | null>(null)
  const unreadCount = notifications.filter(
    (n) => n.readStatus === 'unread',
  ).length

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        controlsRef.current &&
        event.target instanceof Node &&
        !controlsRef.current.contains(event.target)
      ) {
        setOpenPopover(null)
      }
    }
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpenPopover(null)
    }
    document.addEventListener('mousedown', handleClickOutside)
    document.addEventListener('keydown', handleEscape)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('keydown', handleEscape)
    }
  }, [])

  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between border-b border-[#E7ECF3] bg-white px-4 sm:px-6 lg:static print:hidden">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileSidebar}
          aria-label="Open navigation menu"
          className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#E7ECF3] bg-white text-[#18213B] transition-colors hover:bg-[#F7F9FF] lg:hidden"
        >
          <Menu className="h-4.5 w-4.5" />
        </button>
        <h1 className="text-lg font-semibold tracking-tight text-[#18213B] sm:text-xl">
          {pageTitle}
        </h1>
      </div>

      <div ref={controlsRef} className="relative flex items-center gap-2.5">
        {/* Messages Icon */}
        <div className="relative">
          <button
            type="button"
            onClick={() =>
              setOpenPopover((prev) =>
                prev === 'messages' ? null : 'messages',
              )
            }
            aria-label="Toggle messages"
            aria-expanded={openPopover === 'messages'}
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#E7ECF3] bg-white text-[#64748B] transition-colors hover:border-[#AFC5FF] hover:bg-[#F7F9FF] hover:text-[#18213B]"
          >
            <MessageSquare className="h-4 w-4" />
          </button>

          {openPopover === 'messages' && (
            <div className="surface-card-elevated absolute right-0 top-11 z-40 w-72 rounded-[14px] p-3.5 sm:w-80">
              <div className="flex items-center justify-between border-b border-[#E7ECF3] pb-2">
                <p className="text-xs font-semibold text-[#18213B]">
                  Site Messages
                </p>
                <span className="text-[11px] font-medium text-[#215DE9]">
                  {messages.length} recent
                </span>
              </div>
              <div className="mt-2.5 space-y-2.5">
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className="flex items-start gap-2.5 rounded-xl p-1.5 transition-colors hover:bg-[#F7F9FF]"
                  >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#F0F4FF] text-xs font-semibold text-[#215DE9]">
                      {msg.initials}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="truncate text-xs font-semibold text-[#18213B]">
                          {msg.sender}
                        </p>
                        <span className="shrink-0 text-[10px] text-[#64748B]">
                          {msg.time}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#64748B]">{msg.role}</p>
                      <p className="mt-0.5 truncate text-xs text-[#18213B]">
                        {msg.preview}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Notifications Bell (Synchronized with Canonical Notifications State) */}
        <div className="relative">
          <button
            type="button"
            onClick={() =>
              setOpenPopover((prev) =>
                prev === 'notifications' ? null : 'notifications',
              )
            }
            aria-label="Toggle notifications"
            aria-expanded={openPopover === 'notifications'}
            className="relative inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#E7ECF3] bg-white text-[#64748B] transition-colors hover:border-[#AFC5FF] hover:bg-[#F7F9FF] hover:text-[#18213B]"
          >
            <Bell className="h-4 w-4" />
            {unreadCount > 0 && (
              <span
                className="absolute right-2 top-2 h-2 w-2 rounded-full bg-[#EF4444] ring-2 ring-white"
                aria-hidden="true"
              />
            )}
          </button>

          {openPopover === 'notifications' && (
            <div className="surface-card-elevated absolute right-0 top-11 z-40 w-80 max-w-[calc(100vw-2rem)] overflow-hidden rounded-[14px] sm:w-96">
              <div className="flex items-center justify-between border-b border-[#E7ECF3] px-3.5 py-2.5">
                <p className="text-xs font-semibold text-[#18213B]">
                  Notifications ({unreadCount} unread)
                </p>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={onMarkAllNotificationsRead}
                    className="cursor-pointer text-[11px] font-medium text-[#215DE9] hover:underline"
                  >
                    Mark all read
                  </button>
                )}
              </div>

              <div className="max-h-[320px] space-y-2 overflow-y-auto p-3">
                {notifications.length === 0 ? (
                  <p className="py-6 text-center text-xs text-[#64748B]">
                    No notifications available.
                  </p>
                ) : (
                  notifications.slice(0, 8).map((item) => {
                    const meta = NOTIFICATION_TYPE_META[item.type]
                    const Icon = meta.icon
                    const isUnread = item.readStatus === 'unread'

                    return (
                      <div
                        key={item.id}
                        className={`rounded-xl border p-2.5 transition-colors ${
                          isUnread
                            ? 'border-[#AFC5FF]/60 bg-[#F7F9FF]'
                            : 'border-[#E7ECF3] bg-white'
                        }`}
                      >
                        <div className="flex items-start gap-2.5">
                          <span
                            className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${meta.iconBgClass}`}
                          >
                            <Icon className="h-3.5 w-3.5" />
                          </span>

                          <div className="min-w-0 flex-1">
                            <div className="flex items-start justify-between gap-2">
                              <button
                                type="button"
                                onClick={() => {
                                  onOpenNotificationTarget(item)
                                  setOpenPopover(null)
                                }}
                                className="min-w-0 flex-1 cursor-pointer text-left text-xs font-semibold text-[#18213B] hover:text-[#215DE9]"
                              >
                                <span className="line-clamp-1">{item.title}</span>
                              </button>

                              <div className="flex shrink-0 items-center gap-1">
                                <button
                                  type="button"
                                  title={
                                    isUnread ? 'Mark as read' : 'Mark as unread'
                                  }
                                  aria-label={
                                    isUnread ? 'Mark as read' : 'Mark as unread'
                                  }
                                  onClick={() =>
                                    isUnread
                                      ? onMarkNotificationRead(item.id)
                                      : onMarkNotificationUnread(item.id)
                                  }
                                  className="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-md text-[#64748B] hover:bg-white hover:text-[#215DE9]"
                                >
                                  {isUnread ? (
                                    <MailOpen className="h-3 w-3" />
                                  ) : (
                                    <Mail className="h-3 w-3" />
                                  )}
                                </button>
                                <button
                                  type="button"
                                  title="Delete notification"
                                  aria-label={`Delete ${item.title}`}
                                  onClick={() => onDeleteNotification(item.id)}
                                  className="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-md text-[#64748B] hover:bg-red-50 hover:text-red-600"
                                >
                                  <Trash2 className="h-3 w-3" />
                                </button>
                              </div>
                            </div>

                            <p className="mt-0.5 line-clamp-2 text-[11px] leading-snug text-[#64748B]">
                              {item.description}
                            </p>
                            <p className="mt-1 text-[10px] text-[#94A3B8]">
                              {item.type} · {item.displayTime}
                            </p>
                          </div>
                        </div>
                      </div>
                    )
                  })
                )}
              </div>

              <div className="border-t border-[#E7ECF3] bg-[#F7F9FF] px-3.5 py-2">
                <button
                  type="button"
                  onClick={() => {
                    onSelectRoute('/app/notifications')
                    setOpenPopover(null)
                  }}
                  className="w-full cursor-pointer text-center text-xs font-semibold text-[#215DE9] hover:underline"
                >
                  View all notifications ({notifications.length})
                </button>
              </div>
            </div>
          )}
        </div>

        {/* User Avatar + Profile Dropdown (Synced with Profile Settings) */}
        <div className="relative">
          <button
            type="button"
            onClick={() =>
              setOpenPopover((prev) => (prev === 'profile' ? null : 'profile'))
            }
            aria-label="Open profile menu"
            aria-expanded={openPopover === 'profile'}
            className="flex cursor-pointer items-center gap-1.5 rounded-full border border-[#E7ECF3] bg-white py-1 pl-1 pr-2 transition-colors hover:border-[#AFC5FF] hover:bg-[#F7F9FF]"
          >
            <TeamAvatar
              name={userProfile.fullName}
              initials={userProfile.avatarInitials}
              avatarColor="bg-gradient-to-br from-[#215DE9] to-[#4389F5] text-white"
              imageUrl={userProfile.profileImageUrl}
              size="xs"
            />
            {userProfile.showGreetingName && (
              <span className="hidden max-w-[110px] truncate text-xs font-medium text-[#18213B] sm:inline">
                {userProfile.fullName.split(' ')[0]}
              </span>
            )}
            <ChevronDown className="h-3.5 w-3.5 text-[#64748B]" />
          </button>

          {openPopover === 'profile' && (
            <div className="surface-card-elevated absolute right-0 top-11 z-40 w-60 rounded-[14px] p-2">
              <div className="border-b border-[#E7ECF3] px-3 py-2">
                <p className="truncate text-sm font-semibold text-[#18213B]">
                  {userProfile.fullName}
                </p>
                {userProfile.showRoleInMenu && (
                  <p className="truncate text-xs text-[#64748B]">
                    {userProfile.jobRole}
                  </p>
                )}
                <p className="mt-0.5 truncate text-[10px] text-[#94A3B8]">
                  {userProfile.email}
                </p>
              </div>
              <div className="mt-1 space-y-0.5">
                <button
                  type="button"
                  onClick={() => {
                    onSelectRoute('/app/dashboard')
                    setOpenPopover(null)
                  }}
                  className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-medium text-[#18213B] hover:bg-[#F7F9FF]"
                >
                  <User className="h-3.5 w-3.5 text-[#64748B]" />
                  <span>Overview</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onSelectRoute('/app/settings')
                    setOpenPopover(null)
                  }}
                  className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-medium text-[#18213B] hover:bg-[#F7F9FF]"
                >
                  <Settings className="h-3.5 w-3.5 text-[#64748B]" />
                  <span>Settings</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setOpenPopover(null)
                    onNavigateHome('/login')
                  }}
                  className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-medium text-[#DC2626] hover:bg-red-50"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>Sign out</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  )
})
