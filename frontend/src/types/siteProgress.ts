export type SiteIssueSeverity = 'Low' | 'Medium' | 'High'

export type SiteIssueStatus = 'Open' | 'In Progress' | 'Resolved'

export type SiteObservationCategory =
  | 'Quality'
  | 'Safety'
  | 'Weather'
  | 'Logistics'
  | 'Inspection'

export interface SitePhoto {
  id: string
  /** Browser-side preview URL or seeded local asset path (not permanent cloud storage). */
  url: string
  fileName: string
  caption: string
  uploadedAt: string
  sizeBytes: number
  mimeType: string
  /** Reserved key for future backend/object storage integration. */
  storageKey?: string
}

export interface SiteObservation {
  id: string
  summary: string
  category: SiteObservationCategory
  recordedBy: string
  recordedAt: string
}

export interface SiteProgressReport {
  id: string
  projectId: string
  reportDate: string
  preparedById: string
  workCompleted: string
  workPlannedNextDay: string
  issuesOrDelays: string
  observationsSummary: string
  observations: SiteObservation[]
  reportedProgress: number
  relatedTaskIds: string[]
  photos: SitePhoto[]
}

export interface SiteProgressReportFormValues {
  projectId: string
  reportDate: string
  preparedById: string
  workCompleted: string
  workPlannedNextDay: string
  issuesOrDelays: string
  observationsSummary: string
  reportedProgress: string
  relatedTaskIds: string[]
  photos: SitePhoto[]
}

export interface SiteIssue {
  id: string
  title: string
  projectId: string
  description: string
  reportedDate: string
  reportedById: string
  severity: SiteIssueSeverity
  status: SiteIssueStatus
  assignedMemberId: string | null
  resolutionNotes: string
  relatedReportId?: string
}

export interface SiteIssueFormValues {
  title: string
  projectId: string
  description: string
  reportedDate: string
  reportedById: string
  severity: SiteIssueSeverity
  status: SiteIssueStatus
  assignedMemberId: string
  resolutionNotes: string
}
