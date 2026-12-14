import type { DashboardRoute } from './dashboard'

export type NotificationType =
  | 'Project Updates'
  | 'Task Assignments'
  | 'Task Deadline Reminders'
  | 'Overdue Tasks'
  | 'Budget Alerts'
  | 'Low-Stock Alerts'
  | 'Site Issues'
  | 'Site Progress Updates'
  | 'Document Updates'
  | 'Team Assignments'

export type NotificationReadStatus = 'read' | 'unread'

export type NotificationFrequency =
  | 'Immediately'
  | 'Daily Summary'
  | 'Weekly Summary'

export interface Notification {
  id: string
  title: string
  description: string
  type: NotificationType
  projectId: string | null
  createdAt: string
  displayTime: string
  readStatus: NotificationReadStatus
  targetRoute: DashboardRoute
  targetEntityId?: string
  eventKey?: string
}

export interface NotificationPreferences {
  categories: Record<NotificationType, boolean>
  frequency: NotificationFrequency
}

export interface UserProfileSettings {
  fullName: string
  email: string
  phone: string
  jobRole: string
  avatarInitials: string
  profileImageUrl: string
  showGreetingName: boolean
  showRoleInMenu: boolean
}

export interface CompanySettings {
  companyName: string
  companyEmail: string
  contactNumber: string
  officeAddress: string
  city: string
  state: string
  country: string
  website: string
}

export type DensityPreference = 'comfortable' | 'compact'
export type MotionPreference = 'system' | 'reduce' | 'no-preference'

export interface AppearancePreferences {
  density: DensityPreference
  sidebarCollapsed: boolean
  reducedMotion: MotionPreference
}

export type SettingsSectionId =
  | 'profile'
  | 'company'
  | 'notifications'
  | 'appearance'
  | 'account'
