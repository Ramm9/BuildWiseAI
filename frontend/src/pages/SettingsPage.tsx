import {
  Bell,
  Building2,
  Palette,
  Settings as SettingsIcon,
  ShieldCheck,
  User,
} from 'lucide-react'
import type {
  AppearancePreferences,
  CompanySettings,
  NotificationPreferences,
  SettingsSectionId,
  UserProfileSettings,
} from '../types/notifications'
import {
  CompanySettingsTab,
  ProfileSettingsTab,
} from '../components/settings/SettingsSectionsA'
import {
  AccountSettingsTab,
  AppearancePreferencesTab,
  NotificationPreferencesTab,
} from '../components/settings/SettingsSectionsB'

interface SettingsPageProps {
  activeSection: SettingsSectionId
  onChangeSection: (section: SettingsSectionId) => void
  profile: UserProfileSettings
  company: CompanySettings
  notificationPreferences: NotificationPreferences
  appearance: AppearancePreferences
  onSaveProfile: (next: UserProfileSettings) => void
  onSaveCompany: (next: CompanySettings) => void
  onResetCompany: () => void
  onSaveNotificationPreferences: (next: NotificationPreferences) => void
  onChangeAppearance: (next: AppearancePreferences) => void
  onSignOut: () => void
}

const SETTINGS_NAV_ITEMS: Array<{
  id: SettingsSectionId
  label: string
  description: string
  icon: typeof User
}> = [
  {
    id: 'profile',
    label: 'Profile Settings',
    description: 'Name, email, role & avatar',
    icon: User,
  },
  {
    id: 'company',
    label: 'Company Settings',
    description: 'Organization & contact info',
    icon: Building2,
  },
  {
    id: 'notifications',
    label: 'Notification Preferences',
    description: 'Category toggles & frequency',
    icon: Bell,
  },
  {
    id: 'appearance',
    label: 'Appearance Preferences',
    description: 'Density, sidebar & motion',
    icon: Palette,
  },
  {
    id: 'account',
    label: 'Account Settings',
    description: 'Security & sign-out controls',
    icon: ShieldCheck,
  },
]

export function SettingsPage({
  activeSection,
  onChangeSection,
  profile,
  company,
  notificationPreferences,
  appearance,
  onSaveProfile,
  onSaveCompany,
  onResetCompany,
  onSaveNotificationPreferences,
  onChangeAppearance,
  onSignOut,
}: SettingsPageProps) {

  return (
    <div className="space-y-4">
      {/* Header */}
      <section className="surface-card p-4 sm:p-5">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-lg font-semibold tracking-tight text-[#18213B] sm:text-xl">
            Settings
          </h2>
          <span className="inline-flex items-center gap-1 rounded-full border border-[#AFC5FF]/65 bg-[#F0F4FF] px-2.5 py-0.5 text-[11px] font-medium text-[#215DE9]">
            <SettingsIcon className="h-3 w-3" />
            <span>Workspace Preferences</span>
          </span>
        </div>
        <p className="mt-1 text-xs leading-relaxed text-[#64748B] sm:text-sm">
          Configure your profile, company metadata, notification preferences,
          appearance options, and account overview.
        </p>
      </section>

      {/* Split Layout: Settings Navigation + Active Section */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-start">
        <aside
          aria-label="Settings sections"
          className="surface-card p-2.5 lg:col-span-4 xl:col-span-3"
        >
          <nav className="flex gap-1.5 overflow-x-auto lg:flex-col">
            {SETTINGS_NAV_ITEMS.map((item) => {
              const Icon = item.icon
              const isActive = activeSection === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onChangeSection(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`flex shrink-0 cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2.5 text-left transition-colors ${
                    isActive
                      ? 'bg-[#F0F4FF] text-[#215DE9]'
                      : 'text-[#64748B] hover:bg-[#F7F9FF] hover:text-[#18213B]'
                  }`}
                >
                  <Icon
                    className={`h-4 w-4 shrink-0 ${
                      isActive ? 'text-[#215DE9]' : 'text-[#64748B]'
                    }`}
                  />
                  <div className="min-w-0">
                    <p
                      className={`text-xs font-semibold ${
                        isActive ? 'text-[#215DE9]' : 'text-[#18213B]'
                      }`}
                    >
                      {item.label}
                    </p>
                    <p className="hidden truncate text-[11px] text-[#64748B] lg:block">
                      {item.description}
                    </p>
                  </div>
                </button>
              )
            })}
          </nav>
        </aside>

        <section className="surface-card p-4 sm:p-6 lg:col-span-8 xl:col-span-9">
          {activeSection === 'profile' && (
            <ProfileSettingsTab
              profile={profile}
              onSaveProfile={onSaveProfile}
            />
          )}
          {activeSection === 'company' && (
            <CompanySettingsTab
              key={JSON.stringify(company)}
              company={company}
              onSaveCompany={onSaveCompany}
              onResetCompany={onResetCompany}
            />
          )}
          {activeSection === 'notifications' && (
            <NotificationPreferencesTab
              preferences={notificationPreferences}
              onSavePreferences={onSaveNotificationPreferences}
            />
          )}
          {activeSection === 'appearance' && (
            <AppearancePreferencesTab
              appearance={appearance}
              onChangeAppearance={onChangeAppearance}
            />
          )}
          {activeSection === 'account' && (
            <AccountSettingsTab profile={profile} onSignOut={onSignOut} />
          )}
        </section>
      </div>
    </div>
  )
}
