export type DocumentCategory =
  | 'Contracts & Agreements'
  | 'Architectural Drawings'
  | 'Structural Drawings'
  | 'Engineering Documents'
  | 'Safety Documents'
  | 'Invoices & Bills'
  | 'Reports'
  | 'Permits & Approvals'
  | 'Other'

export type SupportedDocumentType =
  | 'PDF'
  | 'DOCX'
  | 'DOC'
  | 'PNG'
  | 'JPG'
  | 'WEBP'

export type DocumentTag = string

export type DocumentProcessingStatus =
  | 'Pending Backend Indexing'
  | 'Ready for Ingestion'

export interface DocumentVersion {
  id: string
  versionNumber: string
  fileName: string
  fileType: SupportedDocumentType
  mimeType: string
  fileSizeBytes: number
  uploadDate: string
  uploadedById: string
  versionNotes: string
  /** Temporary browser object URL or local asset path; null when no binary file is attached. */
  objectUrl: string | null
  isTemporarySessionFile: boolean
  isCurrent: boolean
  /** Reserved storage key for future Django / object storage persistence. */
  storageKey?: string
}

export interface ProjectDocument {
  id: string
  name: string
  projectId: string
  category: DocumentCategory
  description: string
  documentDate: string
  tags: DocumentTag[]
  relatedTaskId: string | null
  currentVersion: string
  /** Conceptual RAG indexing readiness placeholder for future AI pipeline. */
  ragProcessingStatus: DocumentProcessingStatus
  versions: DocumentVersion[]
}

export interface StagedUploadFile {
  localId: string
  file: File
  documentName: string
  fileType: SupportedDocumentType
  mimeType: string
  fileSizeBytes: number
  objectUrl: string
}

export interface UploadDocumentsBatchValues {
  files: StagedUploadFile[]
  projectId: string
  category: DocumentCategory
  description: string
  uploadedById: string
  documentDate: string
  tags: DocumentTag[]
  relatedTaskId: string
}

export interface DocumentMetadataFormValues {
  name: string
  projectId: string
  category: DocumentCategory
  description: string
  documentDate: string
  tags: DocumentTag[]
  relatedTaskId: string
}

export interface NewDocumentVersionFormValues {
  file: StagedUploadFile
  uploadedById: string
  versionNotes: string
}
