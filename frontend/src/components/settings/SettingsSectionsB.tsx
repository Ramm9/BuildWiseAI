import {
  Bell,
  CheckCircle2,
  Info,
  KeyRound,
  Layout,
  LogOut,
  Palette,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react'
import { useState } from 'react'
import type {
  AppearancePreferences,
  NotificationFrequency,
  NotificationPreferences,
  NotificationType,
  UserProfileSettings,
} from '../../types/notifications'
import {
  ALL_NOTIFICATION_TYPES,
  DEFAULT_NOTIFICATION_PREFERENCES,
  INITIAL_APPEARANCE_PREFERENCES,
} from '../../mock/notificationsData'
import { NOTIFICATION_TYPE_META } from '../notifications/notificationUtils'

interface NotificationPreferencesTabProps {
  preferences: NotificationPreferences
  onSavePreferences: (next: NotificationPreferences) => void
}

const FREQUENCY_OPTIONS: Array<{
  id: NotificationFrequency
  title: string
  description: string
}> = [
  {
    id: 'Immediately',
    title: 'Immediately',
    description: 'Surface new notifications in-app as workspace actions occur.',
  },
  {
    id: 'Daily Summary',
    title: 'Daily Summary',
    description: 'Intended cadence for future daily digest emails/summaries.',
  },
  {
    id: 'Weekly Summary',
    title: 'Weekly Summary',
    description: 'Intended cadence for future weekly executive rollups.',
  },
]

export function NotificationPreferencesTab({
  preferences,
  onSavePreferences,
}: NotificationPreferencesTabProps) {
  const [draft, setDraft] = useState<NotificationPreferences>(preferences)
  const [savedNotice, setSavedNotice] = useState<string | null>(null)

  const toggleCategory = (type: NotificationType) => {
    setDraft((prev) => ({
      ...prev,
      categories: {
        ...prev.categories,
        [type]: !prev.categories[type],
      },
    }))
    setSavedNotice(null)
  }

  const setAllCategories = (enabled: boolean) => {
    const nextCategories = { ...draft.categories }
    for (const type of ALL_NOTIFICATION_TYPES) {
      nextCategories[type] = enabled
    }
    setDraft((prev) => ({
      ...prev,
      categories: nextCategories,
    }))
    setSavedNotice(null)
  }

  const handleReset = () => {
    setDraft(DEFAULT_NOTIFICATION_PREFERENCES)
    onSavePreferences(DEFAULT_NOTIFICATION_PREFERENCES)
    setSavedNotice('Notification preferences reset to defaults.')
  }

  const handleSave = () => {
    onSavePreferences(draft)
    setSavedNotice(
      'Notification preferences saved. Muted categories will not emit new in-app alerts.',
    )
  }

  const enabledCount = ALL_NOTIFICATION_TYPES.filter(
    (t) => draft.categories[t],
  ).length

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E7ECF3] pb-4">
        <div>
          <h3 className="flex items-center gap-2 text-base font-semibold text-[#18213B]">
            <Bell className="h-4 w-4 text-[#215DE9]" />
            <span>Notification Preferences</span>
          </h3>
          <p className="mt-0.5 text-xs text-[#64748B]">
            Choose which construction operations categories trigger notifications ({enabledCount} of {ALL_NOTIFICATION_TYPES.length} enabled).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setAllCategories(true)}
            className="bw-btn-secondary cursor-pointer px-3 py-1.5 text-xs font-medium text-[#215DE9]"
          >
            Enable All
          </button>
          <button
            type="button"
            onClick={() => setAllCategories(false)}
            className="bw-btn-secondary cursor-pointer px-3 py-1.5 text-xs font-medium text-[#64748B]"
          >
            Disable All
          </button>
        </div>
      </div>

      <div className="flex items-start gap-2 rounded-xl border border-[#AFC5FF]/60 bg-[#F0F4FF]/80 px-3.5 py-2.5 text-xs text-[#64748B]">
        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#215DE9]" />
        <span>
          Frontend preferences control in-app alert generation immediately. Email delivery, push alerts, and scheduled digests require future Django backend integration.
        </span>
      </div>

      {savedNotice && (
        <div
          role="status"
          className="flex items-center justify-between gap-2 rounded-xl border border-[#63D2A1]/50 bg-[#63D2A1]/15 px-3.5 py-2.5 text-xs font-medium text-emerald-900"
        >
          <span className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" />
            <span>{savedNotice}</span>
          </span>
          <button
            type="button"
            onClick={() => setSavedNotice(null)}
            className="cursor-pointer font-semibold hover:underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* 10 Category Toggles */}
      <div className="divide-y divide-[#E7ECF3] rounded-2xl border border-[#E7ECF3] bg-white">
        {ALL_NOTIFICATION_TYPES.map((type) => {
          const meta = NOTIFICATION_TYPE_META[type]
          const Icon = meta.icon
          const enabled = draft.categories[type]

          return (
            <div
              key={type}
              className="flex items-center justify-between gap-3 px-4 py-3"
            >
              <div className="flex min-w-0 items-start gap-3">
                <span
                  className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${meta.iconBgClass}`}
                >
                  <Icon className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[#18213B]">{type}</p>
                  <p className="text-[11px] text-[#64748B]">
                    {meta.description}
                  </p>
                </div>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={enabled}
                aria-label={`Toggle ${type}`}
                onClick={() => toggleCategory(type)}
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full p-0.5 transition-colors ${
                  enabled ? 'bg-[#215DE9]' : 'bg-[#CBD5E1]'
                }`}
              >
                <span
                  className={`inline-block h-5 w-5 rounded-full bg-white shadow-xs transition-transform ${
                    enabled ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          )
        })}
      </div>

      {/* Frequency Selector */}
      <div className="space-y-2.5">
        <p className="text-xs font-semibold text-[#18213B]">
          Notification Frequency Preference
        </p>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          {FREQUENCY_OPTIONS.map((opt) => {
            const active = draft.frequency === opt.id
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  setDraft((prev) => ({ ...prev, frequency: opt.id }))
                  setSavedNotice(null)
                }}
                aria-pressed={active}
                className={`cursor-pointer rounded-xl border p-3 text-left transition-colors ${
                  active
                    ? 'border-[#215DE9] bg-[#F0F4FF]'
                    : 'border-[#E7ECF3] bg-white hover:bg-[#FAFBFD]'
                }`}
              >
                <p
                  className={`text-xs font-semibold ${
                    active ? 'text-[#215DE9]' : 'text-[#18213B]'
                  }`}
                >
                  {opt.title}
                </p>
                <p className="mt-0.5 text-[11px] leading-snug text-[#64748B]">
                  {opt.description}
                </p>
              </button>
            )
          })}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-[#E7ECF3] pt-3">
        <button
          type="button"
          onClick={handleReset}
          className="bw-btn-secondary inline-flex cursor-pointer items-center gap-1.5 px-3.5 py-2 text-xs font-medium"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Reset Preferences</span>
        </button>
        <button
          type="button"
          onClick={handleSave}
          className="bw-btn-primary cursor-pointer px-4 py-2 text-xs font-semibold"
        >
          Save Changes
        </button>
      </div>
    </div>
  )
}

interface AppearancePreferencesTabProps {
  appearance: AppearancePreferences
  onChangeAppearance: (next: AppearancePreferences) => void
}

export function AppearancePreferencesTab({
  appearance,
  onChangeAppearance,
}: AppearancePreferencesTabProps) {
  const systemPrefersReduced =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E7ECF3] pb-4">
        <div>
          <h3 className="flex items-center gap-2 text-base font-semibold text-[#18213B]">
            <Palette className="h-4 w-4 text-[#215DE9]" />
            <span>Appearance Preferences</span>
          </h3>
          <p className="mt-0.5 text-xs text-[#64748B]">
            Customize workspace density, sidebar layout, and motion accessibility while preserving the BuildWise AI design system.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onChangeAppearance(INITIAL_APPEARANCE_PREFERENCES)}
          className="bw-btn-secondary inline-flex cursor-pointer items-center gap-1.5 px-3 py-1.5 text-xs font-medium"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Reset Defaults</span>
        </button>
      </div>

      {/* Preserved Theme Card */}
      <div className="rounded-2xl border border-[#AFC5FF]/60 bg-gradient-to-r from-white via-[#F7F9FF] to-[#F0F4FF] p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="rounded-full border border-[#63D2A1]/45 bg-[#63D2A1]/20 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-800">
              Active Design Theme
            </span>
            <h4 className="mt-1.5 text-sm font-semibold text-[#18213B]">
              BuildWise AI White &amp; Pastel Aurora (Default)
            </h4>
            <p className="mt-0.5 text-xs text-[#64748B]">
              White content surfaces paired with pastel blue/lavender accents (#215DE9, #63D2A1, #FECE0A) and Inter typography.
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="h-5 w-5 rounded-full border border-[#E7ECF3] bg-[#FFFFFF]" />
            <span className="h-5 w-5 rounded-full bg-[#215DE9]" />
            <span className="h-5 w-5 rounded-full bg-[#63D2A1]" />
            <span className="h-5 w-5 rounded-full bg-[#FECE0A]" />
          </div>
        </div>
      </div>

      {/* Content Density */}
      <div className="space-y-2">
        <p className="text-xs font-semibold text-[#18213B]">Content Density</p>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {(
            [
              {
                id: 'comfortable',
                title: 'Comfortable Spacing (Default)',
                description:
                  'Standard SaaS breathing room inside the main application shell.',
              },
              {
                id: 'compact',
                title: 'Compact Workspace Density',
                description:
                  'Tighter outer shell gutters to fit more rows and cards on laptop screens.',
              },
            ] as const
          ).map((opt) => {
            const active = appearance.density === opt.id
            return (
              <button
                key={opt.id}
                type="button"
                aria-pressed={active}
                onClick={() =>
                  onChangeAppearance({ ...appearance, density: opt.id })
                }
                className={`cursor-pointer rounded-xl border p-3.5 text-left transition-colors ${
                  active
                    ? 'border-[#215DE9] bg-[#F0F4FF]'
                    : 'border-[#E7ECF3] bg-white hover:bg-[#FAFBFD]'
                }`}
              >
                <p
                  className={`text-xs font-semibold ${
                    active ? 'text-[#215DE9]' : 'text-[#18213B]'
                  }`}
                >
                  {opt.title}
                </p>
                <p className="mt-1 text-[11px] text-[#64748B]">
                  {opt.description}
                </p>
              </button>
            )
          })}
        </div>
      </div>

      {/* Sidebar Layout Preference */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E7ECF3] bg-white p-4">
        <div className="flex items-start gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F0F4FF] text-[#215DE9]">
            <Layout className="h-4.5 w-4.5" />
          </span>
          <div>
            <p className="text-xs font-semibold text-[#18213B]">
              Collapsed Desktop Sidebar (Icon Rail)
            </p>
            <p className="text-[11px] text-[#64748B]">
              Shrinks the desktop left navigation bar to a compact icon rail on screens 1024px+ wide.
            </p>
          </div>
        </div>

        <button
          type="button"
          role="switch"
          aria-checked={appearance.sidebarCollapsed}
          aria-label="Toggle collapsed sidebar preference"
          onClick={() =>
            onChangeAppearance({
              ...appearance,
              sidebarCollapsed: !appearance.sidebarCollapsed,
            })
          }
          className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full p-0.5 transition-colors ${
            appearance.sidebarCollapsed ? 'bg-[#215DE9]' : 'bg-[#CBD5E1]'
          }`}
        >
          <span
            className={`inline-block h-5 w-5 rounded-full bg-white shadow-xs transition-transform ${
              appearance.sidebarCollapsed ? 'translate-x-5' : 'translate-x-0'
            }`}
          />
        </button>
      </div>

      {/* Reduced Motion Preference */}
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-semibold text-[#18213B]">
            Reduced Motion Preference
          </p>
          <span className="text-[11px] text-[#64748B]">
            OS setting detected:{' '}
            <strong className="text-[#18213B]">
              {systemPrefersReduced ? 'Reduced motion' : 'Standard motion'}
            </strong>
          </span>
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          {(
            [
              {
                id: 'system',
                title: 'Follow System',
                description:
                  'Respect OS prefers-reduced-motion automatically.',
              },
              {
                id: 'reduce',
                title: 'Always Reduce Motion',
                description:
                  'Minimize UI transitions and motion effects across the app.',
              },
              {
                id: 'no-preference',
                title: 'Standard Transitions',
                description: 'Keep smooth subtle UI hover and transition easing.',
              },
            ] as const
          ).map((opt) => {
            const active = appearance.reducedMotion === opt.id
            return (
              <button
                key={opt.id}
                type="button"
                aria-pressed={active}
                onClick={() =>
                  onChangeAppearance({ ...appearance, reducedMotion: opt.id })
                }
                className={`cursor-pointer rounded-xl border p-3 text-left transition-colors ${
                  active
                    ? 'border-[#215DE9] bg-[#F0F4FF]'
                    : 'border-[#E7ECF3] bg-white hover:bg-[#FAFBFD]'
                }`}
              >
                <p
                  className={`text-xs font-semibold ${
                    active ? 'text-[#215DE9]' : 'text-[#18213B]'
                  }`}
                >
                  {opt.title}
                </p>
                <p className="mt-0.5 text-[11px] leading-snug text-[#64748B]">
                  {opt.description}
                </p>
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}

interface AccountSettingsTabProps {
  profile: UserProfileSettings
  onSignOut: () => void
}

export function AccountSettingsTab({
  profile,
  onSignOut,
}: AccountSettingsTabProps) {
  return (
    <div className="space-y-4">
      <div className="border-b border-[#E7ECF3] pb-4">
        <h3 className="flex items-center gap-2 text-base font-semibold text-[#18213B]">
          <ShieldCheck className="h-4 w-4 text-[#215DE9]" />
          <span>Account Settings</span>
        </h3>
        <p className="mt-0.5 text-xs text-[#64748B]">
          Review workspace account details, security readiness, and sign-out controls.
        </p>
      </div>

      {/* Account Information */}
      <div className="rounded-2xl border border-[#E7ECF3] bg-white p-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-[#64748B]">
          Account Information
        </p>
        <dl className="mt-3 grid grid-cols-1 gap-3 text-xs sm:grid-cols-2">
          <div>
            <dt className="text-[#64748B]">Account Holder</dt>
            <dd className="mt-0.5 font-semibold text-[#18213B]">
              {profile.fullName}
            </dd>
          </div>
          <div>
            <dt className="text-[#64748B]">Registered Email</dt>
            <dd className="mt-0.5 font-semibold text-[#18213B]">
              {profile.email}
            </dd>
          </div>
          <div>
            <dt className="text-[#64748B]">Assigned Role</dt>
            <dd className="mt-0.5 font-medium text-[#18213B]">
              {profile.jobRole}
            </dd>
          </div>
          <div>
            <dt className="text-[#64748B]">Session Mode</dt>
            <dd className="mt-0.5 inline-flex items-center rounded-full border border-[#AFC5FF]/65 bg-[#F0F4FF] px-2.5 py-0.5 text-[11px] font-medium text-[#215DE9]">
              Frontend Demo Workspace
            </dd>
          </div>
        </dl>
      </div>

      {/* Password & Security (Explicitly marked pending Auth Backend) */}
      <div className="rounded-2xl border border-[#E7ECF3] bg-[#FAFBFD] p-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-[#215DE9] shadow-xs">
              <KeyRound className="h-4.5 w-4.5" />
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h4 className="text-xs font-semibold text-[#18213B] sm:text-sm">
                  Password &amp; Authentication Security
                </h4>
                <span className="rounded-full border border-[#FECE0A]/60 bg-[#FECE0A]/25 px-2 py-0.5 text-[10px] font-medium text-amber-900">
                  Unavailable Until Auth Backend
                </span>
              </div>
              <p className="mt-1 max-w-xl text-xs leading-relaxed text-[#64748B]">
                Password rotation, two-factor authentication (2FA), JWT session revocation, and token management are disabled until the Django authentication backend is connected.
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled
            title="Password changes require future Django authentication backend integration"
            className="bw-btn-secondary cursor-not-allowed px-3.5 py-2 text-xs font-medium opacity-50"
          >
            Change Password
          </button>
        </div>
      </div>

      {/* Sign Out Card */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-200 bg-red-50/40 p-4">
        <div>
          <h4 className="text-xs font-semibold text-[#18213B] sm:text-sm">
            Sign Out of Demo Workspace
          </h4>
          <p className="mt-0.5 text-xs text-[#64748B]">
            Returns cleanly to the BuildWise AI login screen (no authentication session API is terminated).
          </p>
        </div>

        <button
          type="button"
          onClick={onSignOut}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-[12px] border border-red-200 bg-white px-4 py-2 text-xs font-semibold text-red-600 transition-colors hover:bg-red-50"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  )
}
