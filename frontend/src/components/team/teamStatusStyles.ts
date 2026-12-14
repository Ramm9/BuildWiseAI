import type { Task } from '../../types/task'
import type {
  AvailabilityStatus,
  Department,
  ProjectTeamAssignment,
  TeamMember,
  TeamRole,
} from '../../types/team'

export const ALL_TEAM_ROLES: readonly TeamRole[] = [
  'Project Manager',
  'Site Engineer',
  'Civil Engineer',
  'Structural Engineer',
  'Architect',
  'Site Supervisor',
  'Safety Officer',
  'Procurement Officer',
  'Accountant',
  'Skilled Worker',
]

export const ALL_DEPARTMENTS: readonly Department[] = [
  'Project Management',
  'Engineering',
  'Construction Operations',
  'Safety',
  'Procurement',
  'Finance',
  'Administration',
]

export const ALL_AVAILABILITY_STATUSES: readonly AvailabilityStatus[] = [
  'Available',
  'Busy',
  'On Leave',
]

export const AVAILABILITY_BADGE_CLASS: Record<AvailabilityStatus, string> = {
  Available: 'border border-[#63D2A1]/45 bg-[#63D2A1]/20 text-emerald-800',
  Busy: 'border border-[#AFC5FF]/65 bg-[#F0F4FF] text-[#215DE9]',
  'On Leave': 'border border-[#FECE0A]/55 bg-[#FECE0A]/25 text-amber-900',
}

export const AVAILABILITY_DOT_CLASS: Record<AvailabilityStatus, string> = {
  Available: 'bg-[#63D2A1]',
  Busy: 'bg-[#215DE9]',
  'On Leave': 'bg-[#FECE0A]',
}

/**
 * Validates Indian mobile/contact numbers (+91 XXXXX XXXXX, 0XXXXXXXXXX, or 10 digits starting with 6-9).
 */
export function normalizeIndianPhone(raw: string): string | null {
  const cleaned = raw.replace(/[\s()-]/g, '')
  let tenDigits = cleaned
  if (cleaned.startsWith('+91')) {
    tenDigits = cleaned.slice(3)
  } else if (cleaned.startsWith('91') && cleaned.length === 12) {
    tenDigits = cleaned.slice(2)
  } else if (cleaned.startsWith('0') && cleaned.length === 11) {
    tenDigits = cleaned.slice(1)
  }

  if (!/^[6-9]\d{9}$/.test(tenDigits)) {
    return null
  }
  return `+91 ${tenDigits.slice(0, 5)} ${tenDigits.slice(5)}`
}

export function isValidOptionalImageUrl(raw: string): boolean {
  const trimmed = raw.trim()
  if (!trimmed) return true
  return (
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('/') ||
    trimmed.startsWith('data:image/')
  )
}

export interface MemberTaskStats {
  total: number
  pending: number
  inProgress: number
  completed: number
}

export function getMemberTaskStats(
  memberId: string,
  tasks: Task[],
): MemberTaskStats {
  let total = 0
  let pending = 0
  let inProgress = 0
  let completed = 0

  for (const task of tasks) {
    if (task.assigneeId !== memberId) continue
    total += 1
    if (task.status === 'Pending') pending += 1
    else if (task.status === 'In Progress') inProgress += 1
    else if (task.status === 'Completed') completed += 1
  }

  return { total, pending, inProgress, completed }
}

export function calculateTeamKpiSummary(
  members: TeamMember[],
  assignments: ProjectTeamAssignment[],
) {
  const activeMembers = members.filter((member) => !member.archived)
  const activeMemberIds = new Set(activeMembers.map((member) => member.id))
  const availableCount = activeMembers.filter(
    (member) => member.availability === 'Available',
  ).length
  const assignedMemberIds = new Set(
    assignments
      .filter((item) => activeMemberIds.has(item.memberId))
      .map((item) => item.memberId),
  )

  return {
    totalMembers: members.length,
    archivedMembers: members.length - activeMembers.length,
    activeMembers: activeMembers.length,
    availableMembers: availableCount,
    assignedMembersCount: assignedMemberIds.size,
    totalAssignmentsCount: assignments.filter((item) =>
      activeMemberIds.has(item.memberId),
    ).length,
  }
}

export function getNextEmployeeId(members: TeamMember[]): string {
  let maxSeq = 1010
  for (const member of members) {
    const match = /(\d+)$/.exec(member.employeeId)
    if (match) {
      const parsed = Number(match[1])
      if (Number.isFinite(parsed) && parsed > maxSeq) {
        maxSeq = parsed
      }
    }
  }
  return `EMP-${maxSeq + 1}`
}
