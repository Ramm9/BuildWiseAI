export type DashboardRoute =
  | '/app/dashboard'
  | '/app/projects'
  | '/app/tasks'
  | '/app/budget'
  | '/app/materials'
  | '/app/team'
  | '/app/site-progress'
  | '/app/documents'
  | '/app/ai-assistant'
  | '/app/reports'
  | '/app/notifications'
  | '/app/settings'

export type ProjectStatus =
  | 'Planning'
  | 'Active'
  | 'On Track'
  | 'At Risk'
  | 'Delayed'
  | 'Completed'

export interface KpiStat {
  id: string
  title: string
  value: string
  periodLabel: string
  delta: string
  sparkline: number[]
  strokeColor: string
  highlighted?: boolean
}

export interface ProgressBarDatum {
  label: string
  completed: number
  inProgress: number
  pending: number
}

export interface BudgetPoint {
  label: string
  planned: number
  actual: number
  materials: number
}

export interface RecentProject {
  id: string
  name: string
  location: string
  manager: string
  managerInitials: string
  managerColor: string
  progress: number
  status: ProjectStatus
  budgetUsed: string
  dueDate: string
}

export interface NotificationItem {
  id: string
  title: string
  detail: string
  time: string
  unread: boolean
  tone: 'blue' | 'mint' | 'yellow'
}

export interface MessageItem {
  id: string
  sender: string
  initials: string
  role: string
  preview: string
  time: string
}
