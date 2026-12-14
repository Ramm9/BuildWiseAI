import type { ProjectStatus } from './dashboard'

export type ReportCategoryId =
  | 'project-performance'
  | 'financial'
  | 'task-performance'
  | 'inventory'
  | 'site-progress'
  | 'team-performance'

export type ReportStatusFilter = 'All' | ProjectStatus

export interface ReportFilterCriteria {
  projectId: 'ALL' | string
  statusFilter: ReportStatusFilter
  dateFrom: string
  dateTo: string
  category: ReportCategoryId
}

export interface GeneratedReportSnapshot {
  generatedAtLabel: string
  criteria: ReportFilterCriteria
  scopeLabel: string
}
