import type { Project } from '../../types/project'
import type {
  SiteIssue,
  SiteIssueSeverity,
  SiteIssueStatus,
  SitePhoto,
  SiteProgressReport,
} from '../../types/siteProgress'

export const ALL_ISSUE_SEVERITIES: readonly SiteIssueSeverity[] = [
  'Low',
  'Medium',
  'High',
]

export const ALL_ISSUE_STATUSES: readonly SiteIssueStatus[] = [
  'Open',
  'In Progress',
  'Resolved',
]

export const ISSUE_SEVERITY_BADGE_CLASS: Record<SiteIssueSeverity, string> = {
  Low: 'border border-[#E7ECF3] bg-[#F7F9FF] text-[#64748B]',
  Medium: 'border border-[#FECE0A]/55 bg-[#FECE0A]/25 text-amber-900',
  High: 'border border-red-200 bg-red-50 text-red-700',
}

export const ISSUE_STATUS_BADGE_CLASS: Record<SiteIssueStatus, string> = {
  Open: 'border border-[#FECE0A]/55 bg-[#FECE0A]/25 text-amber-900',
  'In Progress': 'border border-[#AFC5FF]/65 bg-[#F0F4FF] text-[#215DE9]',
  Resolved: 'border border-[#63D2A1]/45 bg-[#63D2A1]/20 text-emerald-800',
}

export function getIssueNotesLabel(status: SiteIssueStatus): string {
  switch (status) {
    case 'Open':
      return 'Action Notes'
    case 'In Progress':
      return 'Mitigation Notes'
    case 'Resolved':
      return 'Resolution Notes'
  }
}

export function getIssueNotesPlaceholder(status: SiteIssueStatus): string {
  switch (status) {
    case 'Open':
      return 'Immediate next action or pending clearance required...'
    case 'In Progress':
      return 'Active containment, mitigation steps, or technician dispatch in progress...'
    case 'Resolved':
      return 'Final corrective action verified and closure details...'
  }
}

export const ALLOWED_PHOTO_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
])

export const MAX_PHOTO_SIZE_BYTES = 5 * 1024 * 1024

const EXTENSION_TO_MIME: Record<string, string> = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
}

export function formatFileSizeKb(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '—'
  if (bytes < 1024) return `${bytes} B`
  const kb = bytes / 1024
  if (kb < 1024) return `${Math.round(kb)} KB`
  return `${(kb / 1024).toFixed(1)} MB`
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result)
      } else {
        reject(new Error('Could not read file preview.'))
      }
    }
    reader.onerror = () => reject(new Error('Could not read selected file.'))
    reader.readAsDataURL(file)
  })
}

export async function processSelectedPhotoFiles(
  fileList: FileList | File[],
  startingSeq: number,
  uploadedDateLabel: string,
): Promise<{
  acceptedPhotos: SitePhoto[]
  errors: string[]
  nextSeq: number
}> {
  const files = Array.from(fileList)
  const acceptedPhotos: SitePhoto[] = []
  const errors: string[] = []
  let seq = startingSeq

  for (const file of files) {
    const ext = file.name.split('.').pop()?.toLowerCase() ?? ''
    const resolvedMime = file.type || EXTENSION_TO_MIME[ext] || ''

    if (!ALLOWED_PHOTO_MIME_TYPES.has(resolvedMime)) {
      errors.push(
        `"${file.name}" skipped — only JPEG, PNG, or WebP images are supported.`,
      )
      continue
    }

    if (file.size > MAX_PHOTO_SIZE_BYTES) {
      errors.push(
        `"${file.name}" exceeds the 5 MB per-photo limit (${formatFileSizeKb(file.size)}).`,
      )
      continue
    }

    try {
      const previewUrl = await readFileAsDataUrl(file)
      const baseCaption = file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ')
      acceptedPhotos.push({
        id: `photo-local-${seq}`,
        url: previewUrl,
        fileName: file.name,
        caption: baseCaption || 'Construction site photograph',
        uploadedAt: uploadedDateLabel,
        sizeBytes: file.size,
        mimeType: resolvedMime,
        storageKey: `pending-upload/${file.name}`,
      })
      seq += 1
    } catch {
      errors.push(`Could not generate preview for "${file.name}".`)
    }
  }

  return { acceptedPhotos, errors, nextSeq: seq }
}

export function getLatestReportByProject(
  reports: SiteProgressReport[],
): Map<string, SiteProgressReport> {
  const map = new Map<string, SiteProgressReport>()
  for (const report of reports) {
    const existing = map.get(report.projectId)
    if (!existing || report.reportDate > existing.reportDate) {
      map.set(report.projectId, report)
    } else if (
      report.reportDate === existing.reportDate &&
      report.id.localeCompare(existing.id) > 0
    ) {
      map.set(report.projectId, report)
    }
  }
  return map
}

export function calculateSiteProgressKpis(
  reports: SiteProgressReport[],
  issues: SiteIssue[],
  projects: Project[],
) {
  const activeProjectIds = new Set(
    projects.filter((project) => !project.archived).map((project) => project.id),
  )
  const activeReports = reports.filter((report) =>
    activeProjectIds.has(report.projectId),
  )
  const latestByProject = getLatestReportByProject(activeReports)
  const updatedProjectsCount = latestByProject.size

  let sumReportedProgress = 0
  for (const latest of latestByProject.values()) {
    sumReportedProgress += latest.reportedProgress
  }

  const averageReportedProgress =
    updatedProjectsCount > 0
      ? Math.round(sumReportedProgress / updatedProjectsCount)
      : 0

  const openIssues = issues.filter((issue) => issue.status !== 'Resolved')
  const highSeverityOpenCount = openIssues.filter(
    (issue) => issue.severity === 'High',
  ).length
  const totalPhotosCount = reports.reduce(
    (sum, report) => sum + report.photos.length,
    0,
  )

  return {
    totalReports: reports.length,
    projectsUpdated: updatedProjectsCount,
    activeProjectsTotal: activeProjectIds.size,
    averageReportedProgress,
    openIssuesCount: openIssues.length,
    highSeverityOpenCount,
    totalPhotosCount,
  }
}
