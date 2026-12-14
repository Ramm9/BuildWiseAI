import type { TeamMemberOption } from './task'

export type TeamRole =
  | 'Project Manager'
  | 'Site Engineer'
  | 'Civil Engineer'
  | 'Structural Engineer'
  | 'Architect'
  | 'Site Supervisor'
  | 'Safety Officer'
  | 'Procurement Officer'
  | 'Accountant'
  | 'Skilled Worker'

export type Department =
  | 'Project Management'
  | 'Engineering'
  | 'Construction Operations'
  | 'Safety'
  | 'Procurement'
  | 'Finance'
  | 'Administration'

export type AvailabilityStatus = 'Available' | 'Busy' | 'On Leave'

export interface TeamMember extends TeamMemberOption {
  employeeId: string
  role: TeamRole
  department: Department
  email: string
  phone: string
  joiningDate: string
  availability: AvailabilityStatus
  profileImageUrl?: string
  description: string
  archived: boolean
}

export interface TeamMemberFormValues {
  name: string
  email: string
  phone: string
  employeeId: string
  role: TeamRole
  department: Department
  joiningDate: string
  availability: AvailabilityStatus
  profileImageUrl: string
  description: string
}

export interface ProjectTeamAssignment {
  id: string
  projectId: string
  memberId: string
  projectRole: TeamRole
  assignedDate: string
  notes?: string
}

export interface ProjectAssignmentFormValues {
  memberId: string
  projectRole: TeamRole
  notes: string
}

export type TeamActivityType =
  | 'member_added'
  | 'member_updated'
  | 'member_archived'
  | 'member_restored'
  | 'assignment_added'
  | 'assignment_updated'
  | 'assignment_removed'

export interface TeamActivityRecord {
  id: string
  memberId: string
  projectId?: string
  type: TeamActivityType
  title: string
  description: string
  timestamp: string
}
