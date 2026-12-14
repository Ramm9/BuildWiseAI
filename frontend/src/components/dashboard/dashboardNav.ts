import {
  Activity,
  BarChart3,
  Bell,
  CheckSquare,
  FileText,
  FolderKanban,
  LayoutGrid,
  Package,
  Settings,
  Sparkles,
  Users,
  Wallet,
  type LucideIcon,
} from 'lucide-react'
import type { DashboardRoute } from '../../types/dashboard'

export interface SidebarNavItem {
  label: string
  path: DashboardRoute
  icon: LucideIcon
  badgeCount?: number
}

export interface SidebarNavSection {
  heading: string
  items: SidebarNavItem[]
}

export const SIDEBAR_SECTIONS: SidebarNavSection[] = [
  {
    heading: 'OVERVIEW',
    items: [
      { label: 'Dashboard', path: '/app/dashboard', icon: LayoutGrid },
    ],
  },
  {
    heading: 'PROJECT MANAGEMENT',
    items: [
      { label: 'Projects', path: '/app/projects', icon: FolderKanban },
      {
        label: 'Tasks & Milestones',
        path: '/app/tasks',
        icon: CheckSquare,
      },
      { label: 'Budget & Expenses', path: '/app/budget', icon: Wallet },
    ],
  },
  {
    heading: 'RESOURCES',
    items: [
      {
        label: 'Materials & Inventory',
        path: '/app/materials',
        icon: Package,
      },
      { label: 'Team Management', path: '/app/team', icon: Users },
      { label: 'Site Progress', path: '/app/site-progress', icon: Activity },
    ],
  },
  {
    heading: 'INTELLIGENCE',
    items: [
      { label: 'Documents', path: '/app/documents', icon: FileText },
      { label: 'AI Assistant', path: '/app/ai-assistant', icon: Sparkles },
      { label: 'Reports', path: '/app/reports', icon: BarChart3 },
    ],
  },
]

export const SIDEBAR_BOTTOM_ITEMS: SidebarNavItem[] = [
  { label: 'Notifications', path: '/app/notifications', icon: Bell },
  { label: 'Settings', path: '/app/settings', icon: Settings },
]

export function getPageTitleForRoute(route: DashboardRoute): string {
  if (route === '/app/dashboard') return 'Overview'
  for (const section of SIDEBAR_SECTIONS) {
    const match = section.items.find((item) => item.path === route)
    if (match) return match.label
  }
  const bottomMatch = SIDEBAR_BOTTOM_ITEMS.find((item) => item.path === route)
  return bottomMatch ? bottomMatch.label : 'Overview'
}
