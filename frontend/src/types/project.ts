import type { ProjectStatus } from './dashboard'

export type { ProjectStatus }

export type ProjectType =
  | 'Residential'
  | 'Commercial'
  | 'Infrastructure'
  | 'Industrial'
  | 'Mixed-Use'

export type MilestoneStatus =
  | 'Pending'
  | 'Completed'
  | 'In Progress'
  | 'Upcoming'
  | 'Delayed'

export type ProjectActivityType =
  | 'project_created'
  | 'task_completed'
  | 'site_update'
  | 'material_delivery'
  | 'budget_update'

export type ProjectDetailTab =
  | 'overview'
  | 'tasks'
  | 'budget'
  | 'materials'
  | 'team'
  | 'site-updates'
  | 'documents'

export interface ProjectMilestone {
  id: string
  title: string
  targetDate: string
  status: MilestoneStatus
  completion: number
  owner: string
  linkedTaskCount?: number
  completedTaskCount?: number
}

export interface ProjectActivity {
  id: string
  type: ProjectActivityType
  title: string
  description: string
  timestamp: string
  actor: string
  actorInitials: string
}

export interface Project {
  id: string
  name: string
  description: string
  location: string
  manager: string
  managerInitials: string
  managerColor: string
  clientName: string
  projectType: ProjectType
  startDate: string
  expectedCompletionDate: string
  estimatedBudget: number
  budgetSpent: number
  progress: number
  status: ProjectStatus
  totalTasks: number
  completedTasks: number
  archived: boolean
  milestones: ProjectMilestone[]
  activities: ProjectActivity[]
}

export interface ProjectFormValues {
  name: string
  description: string
  location: string
  manager: string
  startDate: string
  expectedCompletionDate: string
  estimatedBudget: string
  status: ProjectStatus
  clientName: string
  projectType: ProjectType
}
