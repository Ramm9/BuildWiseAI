import type { ProjectStatus, RecentProject } from '../../types/dashboard'
import type { MilestoneStatus, Project, ProjectType } from '../../types/project'

export const ALL_PROJECT_STATUSES: readonly ProjectStatus[] = [
  'Planning',
  'Active',
  'On Track',
  'At Risk',
  'Delayed',
  'Completed',
]

export const ALL_PROJECT_TYPES: readonly ProjectType[] = [
  'Residential',
  'Commercial',
  'Infrastructure',
  'Industrial',
  'Mixed-Use',
]

export const STATUS_BADGE_CLASS: Record<ProjectStatus, string> = {
  Planning: 'border border-[#C5B5FF]/55 bg-[#EEF0FA] text-[#4338CA]',
  Active: 'border border-[#AFCBFF]/65 bg-[#E8F4FF] text-[#1D4ED8]',
  'On Track': 'border border-[#63D2A1]/40 bg-[#63D2A1]/20 text-emerald-800',
  'At Risk': 'border border-[#FECE0A]/50 bg-[#FECE0A]/25 text-amber-900',
  Delayed: 'border border-red-200 bg-red-50 text-red-700',
  Completed: 'border border-[#AFC5FF]/60 bg-[#F0F4FF] text-[#215DE9]',
}

export const PROGRESS_BAR_CLASS: Record<ProjectStatus, string> = {
  Planning: 'bg-[#8B5CF6]',
  Active: 'bg-[#215DE9]',
  'On Track': 'bg-[#63D2A1]',
  'At Risk': 'bg-[#FECE0A]',
  Delayed: 'bg-red-500',
  Completed: 'bg-[#215DE9]',
}

export const MILESTONE_STATUS_BADGE: Record<MilestoneStatus, string> = {
  Pending: 'border border-[#E7ECF3] bg-[#F7F9FF] text-[#64748B]',
  Completed: 'border border-[#63D2A1]/35 bg-[#63D2A1]/20 text-emerald-800',
  'In Progress': 'border border-[#AFC5FF]/55 bg-[#F0F4FF] text-[#215DE9]',
  Upcoming: 'border border-[#E7ECF3] bg-[#F7F9FF] text-[#64748B]',
  Delayed: 'border border-red-200 bg-red-50 text-red-700',
}

const AVATAR_COLOR_POOL = [
  'bg-[#215DE9] text-white',
  'bg-[#63D2A1] text-[#18213B]',
  'bg-[#18213B] text-white',
  'bg-[#FECE0A] text-[#18213B]',
  'bg-[#4338CA] text-white',
]

export function toProjectSlug(id: string): string {
  return id.replace(/^#/, '').trim()
}

export function normalizeProjectId(rawId: string): string {
  try {
    return decodeURIComponent(rawId).replace(/^#/, '').trim().toUpperCase()
  } catch {
    return rawId.replace(/^#/, '').trim().toUpperCase()
  }
}

export function getProjectDetailPath(id: string): string {
  return `/app/projects/${encodeURIComponent(toProjectSlug(id))}`
}

export function getInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
  if (parts.length === 0) return 'BW'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
}

export function getAvatarColor(name: string): string {
  let total = 0
  for (let i = 0; i < name.length; i += 1) {
    total += name.charCodeAt(i)
  }
  return AVATAR_COLOR_POOL[total % AVATAR_COLOR_POOL.length]
}

const INR_EXACT_FORMATTER = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
})

export function formatInrExact(amount: number): string {
  if (!Number.isFinite(amount) || amount === 0) return '₹0'
  const sign = amount < 0 ? '-' : ''
  return `${sign}${INR_EXACT_FORMATTER.format(Math.round(Math.abs(amount)))}`
}

export function formatInrCompact(amount: number): string {
  if (!Number.isFinite(amount) || amount === 0) return '₹0'
  const sign = amount < 0 ? '-' : ''
  const abs = Math.abs(amount)
  if (abs >= 1_00_00_000) {
    return `${sign}₹${Number((abs / 1_00_00_000).toFixed(2))} Cr`
  }
  if (abs >= 1_00_000) {
    return `${sign}₹${Number((abs / 1_00_000).toFixed(2))} Lakh`
  }
  return `${sign}${INR_EXACT_FORMATTER.format(Math.round(abs))}`
}

const DISPLAY_DATE_FORMATTER = new Intl.DateTimeFormat('en-GB', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
})

export function formatDisplayDate(isoDate: string): string {
  if (!isoDate) return '—'
  const parsed = new Date(`${isoDate}T00:00:00Z`)
  if (Number.isNaN(parsed.getTime())) return isoDate
  return DISPLAY_DATE_FORMATTER.format(parsed)
}

export function projectToRecentProject(project: Project): RecentProject {
  return {
    id: project.id,
    name: project.name,
    location: project.location,
    manager: project.manager,
    managerInitials: project.managerInitials,
    managerColor: project.managerColor,
    progress: project.progress,
    status: project.status,
    budgetUsed: formatInrCompact(project.budgetSpent),
    dueDate: formatDisplayDate(project.expectedCompletionDate),
  }
}
