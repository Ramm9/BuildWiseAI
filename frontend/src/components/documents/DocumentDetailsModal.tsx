import {
  Building2,
  Calendar,
  Clock,
  Download,
  ExternalLink,
  FileWarning,
  History,
  Info,
  Pencil,
  Sparkles,
  Tag,
  Trash2,
  Upload,
  X,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import type { DocumentVersion, ProjectDocument } from '../../types/document'
import type { Project } from '../../types/project'
import type { Task } from '../../types/task'
import type { TeamMember } from '../../types/team'
import { formatDisplayDate } from '../projects/projectStatusStyles'
import { TeamAvatar } from '../team/TeamAvatar'
import { DocumentFileIcon } from './DocumentFileIcon'
import {
  CATEGORY_BADGE_CLASS,
  FILE_TYPE_BADGE_CLASS,
  RAG_READINESS_META,
  formatDocumentSize,
  getCurrentDocumentVersion,
  isImageDocumentType,
  triggerVersionDownload,
} from './documentUtils'

interface DocumentDetailsModalProps {
  document: ProjectDocument | null
  projects: Project[]
  tasks: Task[]
  teamMembers: TeamMember[]
  onClose: () => void
  onEditMetadata: (doc: ProjectDocument) => void
  onUploadNewVersion: (doc: ProjectDocument) => void
  onRequestDelete: (doc: ProjectDocument) => void
  onOpenProjectDetails?: (projectId: string) => void
}

function DocumentDetailsBody({
  document: doc,
  projects,
  tasks,
  teamMembers,
  onClose,
  onEditMetadata,
  onUploadNewVersion,
  onRequestDelete,
  onOpenProjectDetails,
}: Omit<DocumentDetailsModalProps, 'document'> & { document: ProjectDocument }) {
  const currentVersion = getCurrentDocumentVersion(doc)
  const [inspectedVersionId, setInspectedVersionId] = useState(
    currentVersion.id,
  )
  const [downloadNotice, setDownloadNotice] = useState<string | null>(null)

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.document.addEventListener('keydown', handleKeyDown)
    return () => window.document.removeEventListener('keydown', handleKeyDown)
  }, [onClose])

  const inspectedVersion: DocumentVersion =
    doc.versions.find((item) => item.id === inspectedVersionId) ?? currentVersion

  const project = projects.find((item) => item.id === doc.projectId) ?? null
  const relatedTask = doc.relatedTaskId
    ? (tasks.find((item) => item.id === doc.relatedTaskId) ?? null)
    : null
  const memberMap = new Map(teamMembers.map((item) => [item.id, item]))
  const uploader = memberMap.get(inspectedVersion.uploadedById) ?? null

  const canPreviewPdf =
    inspectedVersion.fileType === 'PDF' && Boolean(inspectedVersion.objectUrl)
  const canPreviewImage =
    isImageDocumentType(inspectedVersion.fileType) &&
    Boolean(inspectedVersion.objectUrl)

  const handleDownload = (version: DocumentVersion) => {
    const ok = triggerVersionDownload(version)
    if (!ok) {
      setDownloadNotice(
        `No local file binary is attached for sample entry "${version.fileName}". Upload a new local version to enable direct browser download.`,
      )
    } else {
      setDownloadNotice(null)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#18213B]/35 p-3 sm:p-5"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="doc-details-modal-title"
    >
      <div
        onClick={(event) => event.stopPropagation()}
        className="surface-card-elevated flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-[18px]"
      >
        {/* Header */}
        <div className="flex shrink-0 flex-wrap items-start justify-between gap-3 border-b border-[#E7ECF3] bg-white px-5 py-4 sm:px-6">
          <div className="flex min-w-0 flex-1 items-start gap-3">
            <DocumentFileIcon
              fileType={inspectedVersion.fileType}
              objectUrl={inspectedVersion.objectUrl}
              altText={doc.name}
              size="lg"
            />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-lg border border-[#E7ECF3] bg-[#F0F4FF] px-2 py-0.5 text-[11px] font-semibold text-[#215DE9]">
                  {doc.id}
                </span>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${FILE_TYPE_BADGE_CLASS[inspectedVersion.fileType]}`}
                >
                  {inspectedVersion.fileType}
                </span>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                    inspectedVersion.isCurrent
                      ? 'border border-[#63D2A1]/45 bg-[#63D2A1]/20 text-emerald-800'
                      : 'border border-[#FECE0A]/55 bg-[#FECE0A]/25 text-amber-900'
                  }`}
                >
                  v{inspectedVersion.versionNumber} ·{' '}
                  {inspectedVersion.isCurrent ? 'Current' : 'Earlier Version'}
                </span>
              </div>
              <h2
                id="doc-details-modal-title"
                className="mt-1.5 break-words text-base font-semibold leading-snug text-[#18213B] sm:text-lg"
              >
                {doc.name}
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close document preview"
            className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-[#E7ECF3] text-[#64748B] hover:bg-[#F7F9FF]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 space-y-5 overflow-y-auto px-5 py-4 sm:px-6 sm:py-5">
          {!inspectedVersion.isCurrent && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#FECE0A]/60 bg-[#FECE0A]/20 px-3.5 py-2.5 text-xs text-amber-950">
              <span>
                Inspecting historical version{' '}
                <strong>v{inspectedVersion.versionNumber}</strong> (uploaded{' '}
                {formatDisplayDate(inspectedVersion.uploadDate)}). Latest is{' '}
                <strong>v{doc.currentVersion}</strong>.
              </span>
              <button
                type="button"
                onClick={() => setInspectedVersionId(currentVersion.id)}
                className="cursor-pointer rounded-lg border border-amber-900/20 bg-white px-2.5 py-1 text-[11px] font-semibold text-[#18213B] hover:bg-[#F7F9FF]"
              >
                Switch to Current (v{doc.currentVersion})
              </button>
            </div>
          )}

          {downloadNotice && (
            <div className="flex items-start gap-2 rounded-xl border border-[#FECE0A]/60 bg-[#FECE0A]/20 px-3.5 py-2.5 text-[11px] text-amber-950">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span>{downloadNotice}</span>
            </div>
          )}

          {/* Browser Preview Pane */}
          <section className="rounded-2xl border border-[#E7ECF3] bg-[#FAFBFD] p-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wide text-[#64748B]">
                  Document Preview
                </h3>
                <p className="text-[11px] text-[#64748B]">
                  {inspectedVersion.fileName} ·{' '}
                  {formatDocumentSize(inspectedVersion.fileSizeBytes)}
                </p>
              </div>
              {canPreviewPdf && inspectedVersion.objectUrl && (
                <a
                  href={inspectedVersion.objectUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 rounded-lg border border-[#E7ECF3] bg-white px-2.5 py-1 text-[11px] font-medium text-[#215DE9] hover:bg-[#F0F4FF]"
                >
                  <span>Open in New Tab</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              )}
            </div>

            {canPreviewPdf && inspectedVersion.objectUrl ? (
              <iframe
                src={inspectedVersion.objectUrl}
                title={`PDF preview for ${inspectedVersion.fileName}`}
                className="h-[360px] w-full rounded-xl border border-[#E7ECF3] bg-white"
              />
            ) : canPreviewImage && inspectedVersion.objectUrl ? (
              <div className="flex max-h-[360px] items-center justify-center overflow-hidden rounded-xl border border-[#E7ECF3] bg-white p-3">
                <img
                  src={inspectedVersion.objectUrl}
                  alt={doc.name}
                  className="max-h-[330px] w-auto max-w-full rounded-lg object-contain"
                />
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[#E7ECF3] bg-white px-5 py-8 text-center">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#F0F4FF] text-[#215DE9]">
                  <FileWarning className="h-5 w-5" />
                </span>
                <p className="mt-3 text-xs font-semibold text-[#18213B] sm:text-sm">
                  {inspectedVersion.fileType === 'DOCX' ||
                  inspectedVersion.fileType === 'DOC'
                    ? `${inspectedVersion.fileType} Preview Unavailable in Browser`
                    : 'Local Preview Not Available for Sample Record'}
                </p>
                <p className="mt-1 max-w-md text-[11px] leading-relaxed text-[#64748B]">
                  {inspectedVersion.fileType === 'DOCX' ||
                  inspectedVersion.fileType === 'DOC'
                    ? 'Microsoft Word documents (DOC/DOCX) cannot render natively inside the browser without server conversion. Use Download (when a local file is attached) or upload a PDF revision for inline preview.'
                    : 'This seeded metadata entry does not embed a raw binary PDF file. Upload a local PDF or image version to preview it inline in this browser session.'}
                </p>
                <div className="mt-3 flex flex-wrap items-center justify-center gap-2 text-[11px] text-[#64748B]">
                  <span className="rounded-lg border border-[#E7ECF3] bg-[#F7F9FF] px-2.5 py-1">
                    Format: {inspectedVersion.fileType}
                  </span>
                  <span className="rounded-lg border border-[#E7ECF3] bg-[#F7F9FF] px-2.5 py-1">
                    Size: {formatDocumentSize(inspectedVersion.fileSizeBytes)}
                  </span>
                </div>
              </div>
            )}

            {inspectedVersion.isTemporarySessionFile && (
              <p className="mt-2.5 flex items-center gap-1.5 text-[11px] text-[#64748B]">
                <Info className="h-3.5 w-3.5 shrink-0 text-[#215DE9]" />
                <span>
                  Temporary session file preview (not persisted after full page reload until backend storage is integrated).
                </span>
              </p>
            )}
          </section>

          {/* Metadata & RAG Readiness */}
          <section className="grid grid-cols-1 gap-4 rounded-2xl border border-[#E7ECF3] bg-white p-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <p className="text-[11px] text-[#64748B]">Project</p>
              {project && onOpenProjectDetails ? (
                <button
                  type="button"
                  onClick={() => {
                    onClose()
                    onOpenProjectDetails(project.id)
                  }}
                  className="mt-0.5 inline-flex cursor-pointer items-center gap-1 text-left text-xs font-semibold text-[#215DE9] hover:underline"
                >
                  <Building2 className="h-3.5 w-3.5 shrink-0" />
                  <span>{project.name}</span>
                </button>
              ) : (
                <p className="mt-0.5 text-xs font-semibold text-[#18213B]">
                  {project?.name ?? doc.projectId}
                </p>
              )}
            </div>

            <div>
              <p className="text-[11px] text-[#64748B]">Category</p>
              <span
                className={`mt-1 inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-medium ${CATEGORY_BADGE_CLASS[doc.category]}`}
              >
                {doc.category}
              </span>
            </div>

            <div>
              <p className="text-[11px] text-[#64748B]">Uploaded By</p>
              <div className="mt-1 flex items-center gap-2">
                {uploader ? (
                  <TeamAvatar
                    name={uploader.name}
                    initials={uploader.initials}
                    avatarColor={uploader.avatarColor}
                    imageUrl={uploader.profileImageUrl}
                    size="xs"
                  />
                ) : null}
                <span className="text-xs font-medium text-[#18213B]">
                  {uploader?.name ?? inspectedVersion.uploadedById}
                </span>
              </div>
            </div>

            <div>
              <p className="text-[11px] text-[#64748B]">Document Date</p>
              <p className="mt-0.5 flex items-center gap-1 text-xs font-medium text-[#18213B]">
                <Calendar className="h-3.5 w-3.5 text-[#64748B]" />
                <span>{formatDisplayDate(doc.documentDate)}</span>
              </p>
            </div>

            <div>
              <p className="text-[11px] text-[#64748B]">Upload Date (v{inspectedVersion.versionNumber})</p>
              <p className="mt-0.5 text-xs font-medium text-[#18213B]">
                {formatDisplayDate(inspectedVersion.uploadDate)}
              </p>
            </div>

            <div>
              <p className="text-[11px] text-[#64748B]">AI RAG Readiness</p>
              <p
                className={`mt-1 inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-medium ${RAG_READINESS_META[doc.ragProcessingStatus].badgeClass}`}
              >
                {doc.ragProcessingStatus === 'Ready for Ingestion' ? (
                  <Sparkles className="h-3 w-3 shrink-0" />
                ) : (
                  <Clock className="h-3 w-3 shrink-0" />
                )}
                <span>{doc.ragProcessingStatus}</span>
              </p>
            </div>

            <div className="sm:col-span-2 lg:col-span-3 rounded-xl border border-[#E7ECF3] bg-[#F7F9FF] px-3.5 py-2.5 text-xs">
              <div className="flex items-start gap-2">
                <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#215DE9]" />
                <div className="space-y-1">
                  <p className="font-medium text-[#18213B]">
                    {doc.ragProcessingStatus}:{' '}
                    <span className="font-normal text-[#64748B]">
                      {RAG_READINESS_META[doc.ragProcessingStatus].summary}
                    </span>
                  </p>
                  <p className="text-[11px] leading-relaxed text-[#64748B]">
                    {RAG_READINESS_META[doc.ragProcessingStatus].indexingNote}{' '}
                    Status guide:{' '}
                    <strong className="font-medium text-[#18213B]">
                      Ready for Ingestion
                    </strong>{' '}
                    means document metadata and file are prepared locally;{' '}
                    <strong className="font-medium text-[#18213B]">
                      Pending Backend Indexing
                    </strong>{' '}
                    means actual backend document processing has not started.
                  </p>
                </div>
              </div>
            </div>

            {relatedTask && (
              <div className="sm:col-span-2 lg:col-span-3">
                <p className="text-[11px] text-[#64748B]">Related Task</p>
                <p className="mt-0.5 text-xs font-medium text-[#18213B]">
                  {relatedTask.id} — {relatedTask.title} ({relatedTask.status})
                </p>
              </div>
            )}

            <div className="sm:col-span-2 lg:col-span-3">
              <p className="text-[11px] text-[#64748B]">Description</p>
              <p className="mt-0.5 text-xs leading-relaxed text-[#18213B]">
                {doc.description || 'No description provided.'}
              </p>
            </div>

            {doc.tags.length > 0 && (
              <div className="sm:col-span-2 lg:col-span-3">
                <p className="mb-1 flex items-center gap-1 text-[11px] text-[#64748B]">
                  <Tag className="h-3 w-3" />
                  <span>Tags</span>
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {doc.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-[#E7ECF3] bg-[#F7F9FF] px-2.5 py-0.5 text-[11px] font-medium text-[#18213B]"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </section>

          {/* Version History Section */}
          <section className="rounded-2xl border border-[#E7ECF3] bg-white p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E7ECF3] pb-3">
              <div>
                <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-[#64748B]">
                  <History className="h-3.5 w-3.5 text-[#215DE9]" />
                  <span>Version History ({doc.versions.length})</span>
                </h3>
                <p className="mt-0.5 text-[11px] text-[#64748B]">
                  All historical revisions are preserved. Permanent multi-version storage requires Django backend integration.
                </p>
              </div>

              <button
                type="button"
                onClick={() => onUploadNewVersion(doc)}
                className="bw-btn-secondary inline-flex cursor-pointer items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#215DE9]"
              >
                <Upload className="h-3.5 w-3.5" />
                <span>Upload New Version</span>
              </button>
            </div>

            <div className="mt-3 space-y-2.5">
              {doc.versions.map((ver) => {
                const verUploader = memberMap.get(ver.uploadedById)
                const isInspected = ver.id === inspectedVersion.id
                return (
                  <div
                    key={ver.id}
                    className={`flex flex-col gap-2.5 rounded-xl border p-3 text-xs sm:flex-row sm:items-center sm:justify-between ${
                      isInspected
                        ? 'border-[#215DE9] bg-[#F7F9FF]'
                        : 'border-[#E7ECF3] bg-white'
                    }`}
                  >
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold text-[#18213B]">
                          Version {ver.versionNumber}
                        </span>
                        {ver.isCurrent && (
                          <span className="rounded-full border border-[#63D2A1]/45 bg-[#63D2A1]/20 px-2 py-0.5 text-[10px] font-semibold text-emerald-800">
                            Current
                          </span>
                        )}
                        <span className="text-[11px] text-[#64748B]">
                          {formatDisplayDate(ver.uploadDate)} ·{' '}
                          {verUploader?.name ?? ver.uploadedById}
                        </span>
                      </div>
                      <p className="truncate text-[11px] font-medium text-[#215DE9]">
                        {ver.fileName} ({formatDocumentSize(ver.fileSizeBytes)})
                      </p>
                      <p className="text-[11px] text-[#64748B]">
                        {ver.versionNotes || 'No version notes recorded.'}
                      </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setInspectedVersionId(ver.id)
                          setDownloadNotice(null)
                        }}
                        className={`cursor-pointer rounded-lg border px-2.5 py-1.5 text-[11px] font-medium transition-colors ${
                          isInspected
                            ? 'border-[#215DE9] bg-[#215DE9] text-white'
                            : 'border-[#E7ECF3] bg-white text-[#18213B] hover:bg-[#F7F9FF]'
                        }`}
                      >
                        {isInspected ? 'Viewing' : 'Inspect'}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDownload(ver)}
                        disabled={!ver.objectUrl}
                        title={
                          ver.objectUrl
                            ? `Download ${ver.fileName}`
                            : 'No local binary file attached to this sample version'
                        }
                        className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#E7ECF3] bg-white px-2.5 py-1.5 text-[11px] font-medium text-[#18213B] hover:bg-[#F7F9FF] disabled:cursor-not-allowed disabled:opacity-45"
                      >
                        <Download className="h-3.5 w-3.5" />
                        <span>Download</span>
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          </section>
        </div>

        {/* Footer Actions */}
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-2.5 border-t border-[#E7ECF3] bg-[#F7F9FF] px-5 py-3.5 sm:px-6">
          <button
            type="button"
            onClick={() => onRequestDelete(doc)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-[12px] border border-red-200 bg-white px-3.5 py-2 text-xs font-medium text-red-600 hover:bg-red-50"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Delete Document</span>
          </button>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => handleDownload(inspectedVersion)}
              disabled={!inspectedVersion.objectUrl}
              title={
                inspectedVersion.objectUrl
                  ? `Download ${inspectedVersion.fileName}`
                  : 'Download available only when a local file URL is attached'
              }
              className="bw-btn-secondary inline-flex cursor-pointer items-center gap-1.5 px-3.5 py-2 text-xs font-medium disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Download</span>
            </button>
            <button
              type="button"
              onClick={() => onEditMetadata(doc)}
              className="bw-btn-secondary inline-flex cursor-pointer items-center gap-1.5 px-3.5 py-2 text-xs font-medium"
            >
              <Pencil className="h-3.5 w-3.5" />
              <span>Edit Metadata</span>
            </button>
            <button
              type="button"
              onClick={() => onUploadNewVersion(doc)}
              className="bw-btn-primary inline-flex cursor-pointer items-center gap-1.5 px-4 py-2 text-xs font-medium"
            >
              <Upload className="h-3.5 w-3.5" />
              <span>Upload New Version</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export function DocumentDetailsModal(props: DocumentDetailsModalProps) {
  if (!props.document) return null
  return (
    <DocumentDetailsBody
      key={`${props.document.id}-${props.document.versions.length}`}
      document={props.document}
      projects={props.projects}
      tasks={props.tasks}
      teamMembers={props.teamMembers}
      onClose={props.onClose}
      onEditMetadata={props.onEditMetadata}
      onUploadNewVersion={props.onUploadNewVersion}
      onRequestDelete={props.onRequestDelete}
      onOpenProjectDetails={props.onOpenProjectDetails}
    />
  )
}
