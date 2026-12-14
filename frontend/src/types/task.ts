export type TaskStatus = 'Pending' | 'In Progress' | 'Completed'

export type TaskPriority = 'Low' | 'Medium' | 'High'

export type MilestoneStatus = 'Pending' | 'In Progress' | 'Completed'

export type TaskActivityType =
  | 'created'
  | 'status_changed'
  | 'updated'
  | 'milestone_linked'

export interface TaskActivity {
  id: string
  type: TaskActivityType
  title: string
  description: string
  timestamp: string
  actor: string
  actorInitials: string
}

export interface Task {
  id: string
  title: string
  description: string
  projectId: string
  assigneeId: string
  assigneeName: string
  assigneeRole: string
  assigneeInitials: string
  assigneeColor: string
  priority: TaskPriority
  startDate: string
  dueDate: string
  status: TaskStatus
  milestoneId: string | null
  activities: TaskActivity[]
}

export interface Milestone {
  id: string
  name: string
  description: string
  projectId: string
  targetDate: string
  status: MilestoneStatus
  ownerName: string
}

export interface TeamMemberOption {
  id: string
  name: string
  role: string
  initials: string
  avatarColor: string
  archived?: boolean
}

export interface TaskFormValues {
  title: string
  description: string
  projectId: string
  assigneeId: string
  priority: TaskPriority
  startDate: string
  dueDate: string
  status: TaskStatus
  milestoneId: string
}

export interface MilestoneFormValues {
  name: string
  description: string
  projectId: string
  targetDate: string
  status: MilestoneStatus
  ownerName: string
}
