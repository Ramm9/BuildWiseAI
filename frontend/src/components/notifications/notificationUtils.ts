import {
  Activity,
  AlertTriangle,
  Building2,
  CalendarClock,
  CheckSquare,
  Clock,
  FileText,
  Package,
  Users,
  Wallet,
  type LucideIcon,
} from 'lucide-react'
import type { NotificationType } from '../../types/notifications'

export interface NotificationTypeStyle {
  icon: LucideIcon
  badgeClass: string
  iconBgClass: string
  description: string
}

export const NOTIFICATION_TYPE_META: Record<
  NotificationType,
  NotificationTypeStyle
> = {
  'Project Updates': {
    icon: Building2,
    badgeClass: 'border border-[#AFC5FF]/65 bg-[#F0F4FF] text-[#215DE9]',
    iconBgClass: 'bg-[#F0F4FF] text-[#215DE9]',
    description: 'Project creation, status changes, and key schedule updates.',
  },
  'Task Assignments': {
    icon: CheckSquare,
    badgeClass: 'border border-[#63D2A1]/45 bg-[#63D2A1]/20 text-emerald-800',
    iconBgClass: 'bg-[#63D2A1]/20 text-emerald-700',
    description: 'New tasks assigned to engineers and site supervisors.',
  },
  'Task Deadline Reminders': {
    icon: CalendarClock,
    badgeClass: 'border border-[#C5B5FF]/60 bg-[#EEF0FA] text-[#4338CA]',
    iconBgClass: 'bg-[#EEF0FA] text-[#4338CA]',
    description: 'Upcoming task due dates and milestone target reminders.',
  },
  'Overdue Tasks': {
    icon: Clock,
    badgeClass: 'border border-red-200 bg-red-50 text-red-700',
    iconBgClass: 'bg-red-50 text-red-600',
    description: 'Open deliverables past their scheduled completion date.',
  },
  'Budget Alerts': {
    icon: Wallet,
    badgeClass: 'border border-[#FECE0A]/55 bg-[#FECE0A]/25 text-amber-900',
    iconBgClass: 'bg-[#FECE0A]/25 text-amber-800',
    description: 'Near-limit, over-budget, or overdue invoice notifications.',
  },
  'Low-Stock Alerts': {
    icon: Package,
    badgeClass: 'border border-[#FECE0A]/55 bg-[#FECE0A]/25 text-amber-900',
    iconBgClass: 'bg-[#FECE0A]/25 text-amber-800',
    description: 'Materials falling below reorder threshold or out of stock.',
  },
  'Site Issues': {
    icon: AlertTriangle,
    badgeClass: 'border border-red-200 bg-red-50 text-red-700',
    iconBgClass: 'bg-red-50 text-red-600',
    description: 'Field safety, quality, or blocker issues logged on site.',
  },
  'Site Progress Updates': {
    icon: Activity,
    badgeClass: 'border border-[#63D2A1]/45 bg-[#63D2A1]/20 text-emerald-800',
    iconBgClass: 'bg-[#63D2A1]/20 text-emerald-700',
    description: 'Daily field reports submitted by site engineers.',
  },
  'Document Updates': {
    icon: FileText,
    badgeClass: 'border border-[#AFC5FF]/65 bg-[#F0F4FF] text-[#215DE9]',
    iconBgClass: 'bg-[#F0F4FF] text-[#215DE9]',
    description: 'New drawings, contracts, bills, or document revisions.',
  },
  'Team Assignments': {
    icon: Users,
    badgeClass: 'border border-[#C5B5FF]/60 bg-[#EEF0FA] text-[#4338CA]',
    iconBgClass: 'bg-[#EEF0FA] text-[#4338CA]',
    description: 'Workforce allocations and role changes across projects.',
  },
}
