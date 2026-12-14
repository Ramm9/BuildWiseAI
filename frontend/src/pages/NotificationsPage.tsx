import {
  AlertTriangle,
  Bell,
  Building2,
  CheckCheck,
  ExternalLink,
  Mail,
  MailOpen,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Trash2,
  X,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import type {
  Notification,
  NotificationPreferences,
  NotificationReadStatus,
  NotificationType,
} from '../types/notifications'
import type { Project } from '../types/project'
import { ALL_NOTIFICATION_TYPES } from '../mock/notificationsData'
import { NOTIFICATION_TYPE_META } from '../components/notifications/notificationUtils'

interface NotificationsPageProps {
  notifications: Notification[]
  projects: Project[]
  preferences: NotificationPreferences
  onMarkRead: (notificationId: string) => void
  onMarkUnread: (notificationId: string) => void
  onMarkAllRead: () => void
  onDeleteNotification: (notificationId: string) => void
  onClearReadNotifications: () => void
  onOpenNotificationTarget: (notification: Notification) => void
  onOpenProjectDetails: (projectId: string) => void
  onOpenNotificationSettings: () => void
}

type ReadFilterTab = 'all' | NotificationReadStatus
type SortOrder = 'newest' | 'oldest'

const ACTIONABLE_ALERT_TYPES = new Set<NotificationType>([
  'Overdue Tasks',
  'Budget Alerts',
  'Low-Stock Alerts',
  'Site Issues',
])

export function NotificationsPage({
  notifications,
  projects,
  preferences,
  onMarkRead,
  onMarkUnread,
  onMarkAllRead,
  onDeleteNotification,
  onClearReadNotifications,
  onOpenNotificationTarget,
  onOpenProjectDetails,
  onOpenNotificationSettings,
}: NotificationsPageProps) {
  const [readTab, setReadTab] = useState<ReadFilterTab>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState<'All' | NotificationType>(
    'All',
  )
  const [projectFilter, setProjectFilter] = useState<'All' | string>('All')
  const [sortOrder, setSortOrder] = useState<SortOrder>('newest')
  const [confirmClearOpen, setConfirmClearOpen] = useState(false)

  const projectMap = useMemo(
    () => new Map(projects.map((p) => [p.id, p])),
    [projects],
  )

  const summary = useMemo(() => {
    const unread = notifications.filter((n) => n.readStatus === 'unread').length
    const read = notifications.length - unread
    const priorityAlerts = notifications.filter((n) =>
      ACTIONABLE_ALERT_TYPES.has(n.type),
    ).length
    return {
      total: notifications.length,
      unread,
      read,
      priorityAlerts,
    }
  }, [notifications])

  const filteredNotifications = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    const list = notifications.filter((item) => {
      if (readTab !== 'all' && item.readStatus !== readTab) return false
      if (categoryFilter !== 'All' && item.type !== categoryFilter) return false
      if (projectFilter !== 'All' && item.projectId !== projectFilter) {
        return false
      }
      if (query) {
        const projectName = item.projectId
          ? (projectMap.get(item.projectId)?.name.toLowerCase() ?? '')
          : ''
        const hit =
          item.title.toLowerCase().includes(query) ||
          item.description.toLowerCase().includes(query) ||
          item.type.toLowerCase().includes(query) ||
          (item.projectId?.toLowerCase().includes(query) ?? false) ||
          projectName.includes(query)
        if (!hit) return false
      }
      return true
    })

    if (sortOrder === 'oldest') {
      return [...list].reverse()
    }
    return list
  }, [
    notifications,
    readTab,
    categoryFilter,
    projectFilter,
    searchQuery,
    projectMap,
    sortOrder,
  ])

  const hasActiveFilters =
    readTab !== 'all' ||
    Boolean(searchQuery.trim()) ||
    categoryFilter !== 'All' ||
    projectFilter !== 'All' ||
    sortOrder !== 'newest'

  const handleClearFilters = () => {
    setReadTab('all')
    setSearchQuery('')
    setCategoryFilter('All')
    setProjectFilter('All')
    setSortOrder('newest')
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <section className="surface-card p-4 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lg font-semibold tracking-tight text-[#18213B] sm:text-xl">
                Notifications
              </h2>
              <span className="inline-flex items-center gap-1 rounded-full border border-[#AFC5FF]/65 bg-[#F0F4FF] px-2.5 py-0.5 text-[11px] font-medium text-[#215DE9]">
                <Bell className="h-3 w-3" />
                <span>{summary.unread} Unread</span>
              </span>
            </div>
            <p className="mt-1 text-xs leading-relaxed text-[#64748B] sm:text-sm">
              Stay updated with important project activities, deadlines and
              construction operations.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onOpenNotificationSettings}
              className="bw-btn-secondary inline-flex cursor-pointer items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#18213B]"
            >
              <SlidersHorizontal className="h-3.5 w-3.5 text-[#215DE9]" />
              <span>Preferences</span>
            </button>

            <button
              type="button"
              onClick={() => setConfirmClearOpen(true)}
              disabled={summary.read === 0}
              className="bw-btn-secondary inline-flex cursor-pointer items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#64748B] hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-45"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Clear Read ({summary.read})</span>
            </button>

            <button
              type="button"
              onClick={onMarkAllRead}
              disabled={summary.unread === 0}
              className="bw-btn-primary inline-flex cursor-pointer items-center gap-1.5 px-3.5 py-2 text-xs font-semibold disabled:cursor-not-allowed disabled:opacity-45 disabled:shadow-none"
            >
              <CheckCheck className="h-3.5 w-3.5" />
              <span>Mark All as Read</span>
            </button>
          </div>
        </div>

        {/* Summary KPIs */}
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-xl border border-[#E7ECF3] bg-[#F7F9FF] p-3.5">
            <span className="text-[11px] font-medium text-[#64748B]">
              Total Notifications
            </span>
            <p className="mt-1 text-xl font-semibold text-[#18213B]">
              {summary.total}
            </p>
          </div>
          <div className="rounded-xl border border-[#AFC5FF]/60 bg-[#F0F4FF] p-3.5">
            <span className="text-[11px] font-medium text-[#215DE9]">
              Unread Updates
            </span>
            <p className="mt-1 text-xl font-semibold text-[#215DE9]">
              {summary.unread}
            </p>
          </div>
          <div className="rounded-xl border border-[#E7ECF3] bg-white p-3.5">
            <span className="text-[11px] font-medium text-[#64748B]">
              Reviewed / Read
            </span>
            <p className="mt-1 text-xl font-semibold text-[#18213B]">
              {summary.read}
            </p>
          </div>
          <div className="rounded-xl border border-[#FECE0A]/55 bg-[#FECE0A]/15 p-3.5">
            <span className="text-[11px] font-medium text-amber-900">
              Actionable Alerts
            </span>
            <p className="mt-1 text-xl font-semibold text-amber-900">
              {summary.priorityAlerts}
            </p>
          </div>
        </div>
      </section>

      {/* Filters & Listing */}
      <section className="surface-card p-4 sm:p-5">
        <div className="flex flex-col gap-3 border-b border-[#E7ECF3] pb-4">
          {/* Read Status Tabs */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div
              role="tablist"
              aria-label="Filter notifications by read status"
              className="inline-flex rounded-xl border border-[#E7ECF3] bg-[#F7F9FF] p-1 text-xs"
            >
              {(
                [
                  { id: 'all', label: `All (${summary.total})` },
                  { id: 'unread', label: `Unread (${summary.unread})` },
                  { id: 'read', label: `Read (${summary.read})` },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={readTab === tab.id}
                  onClick={() => setReadTab(tab.id)}
                  className={`cursor-pointer rounded-lg px-3 py-1.5 font-medium transition-colors ${
                    readTab === tab.id
                      ? 'bg-white font-semibold text-[#215DE9] shadow-xs'
                      : 'text-[#64748B] hover:text-[#18213B]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleClearFilters}
                className="inline-flex cursor-pointer items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-medium text-[#215DE9] hover:bg-[#F0F4FF]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Clear Filters</span>
              </button>
            )}
          </div>

          {/* Search, Category, Project, Sort */}
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-12">
            <div className="relative lg:col-span-4">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#64748B]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search notifications..."
                aria-label="Search notifications"
                className="bw-input h-9 w-full pl-9 pr-3 text-xs"
              />
            </div>

            <div className="lg:col-span-3">
              <select
                value={categoryFilter}
                onChange={(e) =>
                  setCategoryFilter(e.target.value as 'All' | NotificationType)
                }
                aria-label="Filter by notification category"
                className="bw-input h-9 w-full px-2.5 py-1 text-xs"
              >
                <option value="All">All Categories</option>
                {ALL_NOTIFICATION_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>

            <div className="lg:col-span-3">
              <select
                value={projectFilter}
                onChange={(e) => setProjectFilter(e.target.value)}
                aria-label="Filter by project"
                className="bw-input h-9 w-full px-2.5 py-1 text-xs"
              >
                <option value="All">All Projects</option>
                {projects.map((project) => (
                  <option key={project.id} value={project.id}>
                    {project.id} — {project.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="lg:col-span-2">
              <select
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value as SortOrder)}
                aria-label="Sort notifications"
                className="bw-input h-9 w-full px-2.5 py-1 text-xs"
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
              </select>
            </div>
          </div>
        </div>

        {/* Notifications List */}
        <div className="mt-4 space-y-2.5">
          {filteredNotifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#E7ECF3] bg-[#FAFBFD] px-4 py-12 text-center">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-[#215DE9] shadow-xs">
                <Bell className="h-5 w-5" />
              </span>
              <p className="mt-3 text-sm font-semibold text-[#18213B]">
                No notifications match your view
              </p>
              <p className="mt-1 max-w-sm text-xs text-[#64748B]">
                {hasActiveFilters
                  ? 'Try clearing your active search, read status, category, or project filters.'
                  : 'You are all caught up across projects, tasks, budgets, and field updates.'}
              </p>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleClearFilters}
                  className="bw-btn-secondary mt-3 inline-flex cursor-pointer items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#215DE9]"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Reset Filters</span>
                </button>
              )}
            </div>
          ) : (
            filteredNotifications.map((item) => {
              const meta = NOTIFICATION_TYPE_META[item.type]
              const Icon = meta.icon
              const isUnread = item.readStatus === 'unread'
              const relatedProject = item.projectId
                ? projectMap.get(item.projectId) ?? null
                : null
              const isCategoryMuted = !preferences.categories[item.type]

              return (
                <article
                  key={item.id}
                  className={`flex flex-col gap-3 rounded-2xl border p-3.5 transition-colors sm:flex-row sm:items-start sm:justify-between sm:p-4 ${
                    isUnread
                      ? 'border-[#AFC5FF]/75 bg-[#F7F9FF]'
                      : 'border-[#E7ECF3] bg-white hover:bg-[#FAFBFD]'
                  }`}
                >
                  <div className="flex min-w-0 flex-1 items-start gap-3">
                    <span
                      className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${meta.iconBgClass}`}
                    >
                      <Icon className="h-4.5 w-4.5" />
                    </span>

                    <div className="min-w-0 flex-1 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        {isUnread && (
                          <span
                            className="h-2 w-2 shrink-0 rounded-full bg-[#215DE9]"
                            aria-label="Unread notification"
                          />
                        )}
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${meta.badgeClass}`}
                        >
                          {item.type}
                        </span>
                        {relatedProject && (
                          <button
                            type="button"
                            onClick={() =>
                              onOpenProjectDetails(relatedProject.id)
                            }
                            className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#E7ECF3] bg-white px-2 py-0.5 text-[10px] font-medium text-[#18213B] hover:border-[#AFC5FF] hover:text-[#215DE9]"
                          >
                            <Building2 className="h-2.5 w-2.5 text-[#215DE9]" />
                            <span>
                              {relatedProject.id} · {relatedProject.name}
                            </span>
                          </button>
                        )}
                        {isCategoryMuted && (
                          <span className="rounded-full border border-[#E7ECF3] bg-[#F7F9FF] px-2 py-0.5 text-[10px] text-[#64748B]">
                            Category muted in Settings
                          </span>
                        )}
                        <span className="text-[11px] text-[#64748B]">
                          {item.displayTime}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => onOpenNotificationTarget(item)}
                        className="block cursor-pointer text-left"
                      >
                        <h3 className="text-xs font-semibold text-[#18213B] hover:text-[#215DE9] sm:text-sm">
                          {item.title}
                        </h3>
                      </button>

                      <p className="text-xs leading-relaxed text-[#64748B]">
                        {item.description}
                      </p>
                    </div>
                  </div>

                  {/* Card Actions */}
                  <div className="flex shrink-0 flex-wrap items-center gap-1.5 sm:flex-nowrap">
                    <button
                      type="button"
                      onClick={() => onOpenNotificationTarget(item)}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#AFC5FF]/70 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-[#215DE9] hover:bg-[#F0F4FF]"
                    >
                      <span>Open</span>
                      <ExternalLink className="h-3 w-3" />
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        isUnread
                          ? onMarkRead(item.id)
                          : onMarkUnread(item.id)
                      }
                      title={isUnread ? 'Mark as Read' : 'Mark as Unread'}
                      aria-label={isUnread ? 'Mark as Read' : 'Mark as Unread'}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#E7ECF3] bg-white px-2.5 py-1.5 text-[11px] font-medium text-[#18213B] hover:bg-[#F7F9FF]"
                    >
                      {isUnread ? (
                        <>
                          <MailOpen className="h-3.5 w-3.5 text-[#215DE9]" />
                          <span className="hidden md:inline">Mark Read</span>
                        </>
                      ) : (
                        <>
                          <Mail className="h-3.5 w-3.5 text-[#64748B]" />
                          <span className="hidden md:inline">Mark Unread</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => onDeleteNotification(item.id)}
                      title="Delete notification"
                      aria-label={`Delete notification ${item.title}`}
                      className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border border-[#E7ECF3] bg-white text-[#64748B] hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </article>
              )
            })
          )}
        </div>
      </section>

      {/* Clear Read Confirmation Modal */}
      {confirmClearOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#18213B]/35 p-4"
          onClick={() => setConfirmClearOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="clear-read-modal-title"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="surface-card-elevated w-full max-w-md overflow-hidden rounded-[18px]"
          >
            <div className="flex items-start justify-between gap-3 border-b border-[#E7ECF3] bg-white px-5 py-4">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600">
                  <AlertTriangle className="h-5 w-5" />
                </span>
                <div>
                  <h3
                    id="clear-read-modal-title"
                    className="text-sm font-semibold text-[#18213B]"
                  >
                    Clear Read Notifications
                  </h3>
                  <p className="text-xs text-[#64748B]">
                    Remove all {summary.read} read notifications
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setConfirmClearOpen(false)}
                aria-label="Close confirmation modal"
                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#E7ECF3] text-[#64748B] hover:bg-[#F7F9FF]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="px-5 py-4 text-xs leading-relaxed text-[#64748B]">
              This will clear all notifications marked as Read from both the
              Notifications Centre and the topbar dropdown. Unread notifications
              will be preserved.
            </div>
            <div className="flex items-center justify-end gap-2.5 border-t border-[#E7ECF3] bg-[#F7F9FF] px-5 py-3.5">
              <button
                type="button"
                onClick={() => setConfirmClearOpen(false)}
                className="bw-btn-secondary cursor-pointer px-3.5 py-2 text-xs font-medium"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  onClearReadNotifications()
                  setConfirmClearOpen(false)
                }}
                className="inline-flex cursor-pointer items-center rounded-[12px] bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-700"
              >
                Clear Read
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
