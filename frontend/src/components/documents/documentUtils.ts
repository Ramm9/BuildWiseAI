import type { Project } from '../../types/project'
import type {
  DocumentCategory,
  DocumentProcessingStatus,
  DocumentVersion,
  ProjectDocument,
  StagedUploadFile,
  SupportedDocumentType,
} from '../../types/document'
import { addDaysIsoDate } from '../tasks/taskStatusStyles'

export const ALL_DOCUMENT_CATEGORIES: readonly DocumentCategory[] = [
  'Contracts & Agreements',
  'Architectural Drawings',
  'Structural Drawings',
  'Engineering Documents',
  'Safety Documents',
  'Invoices & Bills',
  'Reports',
  'Permits & Approvals',
  'Other',
]

export const ALL_SUPPORTED_DOCUMENT_TYPES: readonly SupportedDocumentType[] = [
  'PDF',
  'DOCX',
  'DOC',
  'PNG',
  'JPG',
  'WEBP',
]

export const MAX_DOCUMENT_SIZE_BYTES = 10 * 1024 * 1024

export const FILE_TYPE_BADGE_CLASS: Record<SupportedDocumentType, string> = {
  PDF: 'border border-red-200 bg-red-50 text-red-700',
  DOCX: 'border border-[#AFC5FF]/65 bg-[#F0F4FF] text-[#215DE9]',
  DOC: 'border border-[#AFC5FF]/65 bg-[#F0F4FF] text-[#215DE9]',
  PNG: 'border border-[#63D2A1]/45 bg-[#63D2A1]/20 text-emerald-800',
  JPG: 'border border-[#63D2A1]/45 bg-[#63D2A1]/20 text-emerald-800',
  WEBP: 'border border-[#63D2A1]/45 bg-[#63D2A1]/20 text-emerald-800',
}

export const CATEGORY_BADGE_CLASS: Record<DocumentCategory, string> = {
  'Contracts & Agreements': 'border border-[#C5B5FF]/55 bg-[#EEF0FA] text-[#4338CA]',
  'Architectural Drawings': 'border border-[#AFCBFF]/65 bg-[#E8F4FF] text-[#1D4ED8]',
  'Structural Drawings': 'border border-[#AFC5FF]/65 bg-[#F0F4FF] text-[#215DE9]',
  'Engineering Documents': 'border border-[#E7ECF3] bg-[#F7F9FF] text-[#18213B]',
  'Safety Documents': 'border border-[#FECE0A]/55 bg-[#FECE0A]/25 text-amber-900',
  'Invoices & Bills': 'border border-[#63D2A1]/45 bg-[#63D2A1]/20 text-emerald-800',
  Reports: 'border border-[#AFC5FF]/60 bg-[#F0F4FF] text-[#215DE9]',
  'Permits & Approvals': 'border border-[#63D2A1]/40 bg-[#63D2A1]/15 text-emerald-800',
  Other: 'border border-[#E7ECF3] bg-white text-[#64748B]',
}

export const RAG_READINESS_META: Record<
  DocumentProcessingStatus,
  {
    badgeClass: string
    summary: string
    indexingNote: string
  }
> = {
  'Ready for Ingestion': {
    badgeClass: 'border border-[#AFC5FF]/70 bg-[#F0F4FF] text-[#215DE9]',
    summary:
      'Document metadata and file reference are prepared locally for upcoming ingestion.',
    indexingNote:
      'Not yet parsed, chunked, or embedded. Actual document indexing requires future Django backend integration.',
  },
  'Pending Backend Indexing': {
    badgeClass: 'border border-[#FECE0A]/60 bg-[#FECE0A]/25 text-amber-900',
    summary:
      'Document metadata record is saved, and backend document processing has not started.',
    indexingNote:
      'No embeddings or vector index exist yet. Upload & ingestion processing require future Django backend integration.',
  },
}

export const SUPPORTED_UPLOAD_ACCEPT =
  '.pdf,.doc,.docx,.png,.jpg,.jpeg,.webp,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,image/png,image/jpeg,image/webp'

const MIME_TO_TYPE: Record<string, SupportedDocumentType> = {
  'application/pdf': 'PDF',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document':
    'DOCX',
  'application/msword': 'DOC',
  'image/png': 'PNG',
  'image/jpeg': 'JPG',
  'image/webp': 'WEBP',
}

const EXT_TO_TYPE: Record<string, SupportedDocumentType> = {
  pdf: 'PDF',
  docx: 'DOCX',
  doc: 'DOC',
  png: 'PNG',
  jpg: 'JPG',
  jpeg: 'JPG',
  webp: 'WEBP',
}

export function detectSupportedDocumentType(
  file: File,
): SupportedDocumentType | null {
  if (file.type && MIME_TO_TYPE[file.type]) {
    return MIME_TO_TYPE[file.type]
  }
  const ext = file.name.split('.').pop()?.toLowerCase() ?? ''
  return EXT_TO_TYPE[ext] ?? null
}

export function isImageDocumentType(fileType: SupportedDocumentType): boolean {
  return fileType === 'PNG' || fileType === 'JPG' || fileType === 'WEBP'
}

export function formatDocumentSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '—'
  if (bytes < 1024) return `${bytes} B`
  const kb = bytes / 1024
  if (kb < 1024) return `${Math.round(kb)} KB`
  return `${(kb / 1024).toFixed(2)} MB`
}

export function stripFileExtension(fileName: string): string {
  return fileName.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim()
}

export function validateAndStageFiles(
  fileList: FileList | File[],
  existingStaged: StagedUploadFile[],
  startingSeq: number,
): {
  staged: StagedUploadFile[]
  errors: string[]
  nextSeq: number
} {
  const files = Array.from(fileList)
  const staged: StagedUploadFile[] = []
  const errors: string[] = []
  const seenNames = new Set(
    existingStaged.map((item) => item.file.name.toLowerCase()),
  )
  let seq = startingSeq

  for (const file of files) {
    const detectedType = detectSupportedDocumentType(file)
    if (!detectedType) {
      errors.push(
        `"${file.name}" skipped — supported formats are PDF, DOCX, DOC, PNG, JPG/JPEG, and WebP.`,
      )
      continue
    }

    if (file.size === 0) {
      errors.push(`"${file.name}" appears empty (0 bytes).`)
      continue
    }

    if (file.size > MAX_DOCUMENT_SIZE_BYTES) {
      errors.push(
        `"${file.name}" exceeds the ${formatDocumentSize(MAX_DOCUMENT_SIZE_BYTES)} limit (${formatDocumentSize(file.size)}).`,
      )
      continue
    }

    const lowerName = file.name.toLowerCase()
    if (seenNames.has(lowerName)) {
      errors.push(`"${file.name}" is already staged in this upload batch.`)
      continue
    }
    seenNames.add(lowerName)

    const objectUrl = URL.createObjectURL(file)
    staged.push({
      localId: `staged-${seq}`,
      file,
      documentName: stripFileExtension(file.name) || file.name,
      fileType: detectedType,
      mimeType: file.type || 'application/octet-stream',
      fileSizeBytes: file.size,
      objectUrl,
    })
    seq += 1
  }

  return { staged, errors, nextSeq: seq }
}

export function getCurrentDocumentVersion(
  doc: ProjectDocument,
): DocumentVersion {
  return (
    doc.versions.find((version) => version.isCurrent) ??
    doc.versions[0]
  )
}

export function triggerVersionDownload(version: DocumentVersion): boolean {
  if (!version.objectUrl) return false
  const anchor = window.document.createElement('a')
  anchor.href = version.objectUrl
  anchor.download = version.fileName
  window.document.body.appendChild(anchor)
  anchor.click()
  window.document.body.removeChild(anchor)
  return true
}

export function getNextVersionNumber(currentVersion: string): string {
  const numeric = Number.parseFloat(currentVersion)
  if (!Number.isFinite(numeric)) return '2.0'
  return `${Math.floor(numeric) + 1}.0`
}

export function parseTagsInput(raw: string): string[] {
  const parts = raw
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean)
  const seen = new Set<string>()
  const unique: string[] = []
  for (const tag of parts) {
    const key = tag.toLowerCase()
    if (seen.has(key)) continue
    seen.add(key)
    unique.push(tag)
  }
  return unique
}

export function calculateDocumentsKpis(
  documents: ProjectDocument[],
  projects: Project[],
  todayIso: string,
) {
  const activeProjectIds = new Set(
    projects.filter((project) => !project.archived).map((project) => project.id),
  )
  const projectDocsCount = documents.filter((doc) =>
    activeProjectIds.has(doc.projectId),
  ).length
  const projectsCovered = new Set(documents.map((doc) => doc.projectId)).size

  const recentCutoff = addDaysIsoDate(todayIso, -14)
  const recentlyUploadedCount = documents.filter((doc) => {
    const latest = getCurrentDocumentVersion(doc)
    return latest.uploadDate >= recentCutoff
  }).length

  const populatedCategories = new Set(documents.map((doc) => doc.category)).size
  const totalVersions = documents.reduce(
    (sum, doc) => sum + doc.versions.length,
    0,
  )

  return {
    totalDocuments: documents.length,
    totalVersions,
    projectDocuments: projectDocsCount,
    projectsCovered,
    recentlyUploaded: recentlyUploadedCount,
    populatedCategories,
    totalCategoriesSupported: ALL_DOCUMENT_CATEGORIES.length,
  }
}
