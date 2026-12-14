import {
  AlertCircle,
  FileUp,
  Info,
  Trash2,
  UploadCloud,
  X,
} from 'lucide-react'
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
  type FormEvent,
} from 'react'
import type {
  DocumentCategory,
  StagedUploadFile,
  UploadDocumentsBatchValues,
} from '../../types/document'
import type { Project } from '../../types/project'
import type { Task } from '../../types/task'
import type { TeamMember } from '../../types/team'
import { getTodayLocalIsoDate } from '../tasks/taskStatusStyles'
import { DocumentFileIcon } from './DocumentFileIcon'
import {
  ALL_DOCUMENT_CATEGORIES,
  FILE_TYPE_BADGE_CLASS,
  MAX_DOCUMENT_SIZE_BYTES,
  SUPPORTED_UPLOAD_ACCEPT,
  formatDocumentSize,
  parseTagsInput,
  validateAndStageFiles,
} from './documentUtils'

interface DocumentUploadModalProps {
  isOpen: boolean
  fixedProjectId?: string | null
  projects: Project[]
  tasks: Task[]
  teamMembers: TeamMember[]
  onClose: () => void
  onSubmit: (values: UploadDocumentsBatchValues) => void
}

interface FormErrors {
  files?: string
  projectId?: string
  category?: string
  uploadedById?: string
  documentDate?: string
  documentName?: string
}

function isValidIsoDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const parsed = new Date(`${value}T00:00:00Z`)
  return !Number.isNaN(parsed.getTime())
}

function DocumentUploadBody({
  fixedProjectId,
  projects,
  tasks,
  teamMembers,
  onClose,
  onSubmit,
}: Omit<DocumentUploadModalProps, 'isOpen'>) {
  const defaultProject =
    (fixedProjectId
      ? projects.find((item) => item.id === fixedProjectId)
      : undefined) ??
    projects.find((item) => !item.archived) ??
    projects[0]
  const defaultMember =
    teamMembers.find((item) => !item.archived) ?? teamMembers[0]

  const [stagedFiles, setStagedFiles] = useState<StagedUploadFile[]>([])
  const [fileErrors, setFileErrors] = useState<string[]>([])
  const [isDragging, setIsDragging] = useState(false)
  const [projectId, setProjectId] = useState(
    fixedProjectId || defaultProject?.id || '',
  )
  const [category, setCategory] = useState<DocumentCategory>(
    'Engineering Documents',
  )
  const [uploadedById, setUploadedById] = useState(defaultMember?.id || '')
  const [documentDate, setDocumentDate] = useState(getTodayLocalIsoDate)
  const [description, setDescription] = useState('')
  const [tagsRaw, setTagsRaw] = useState('')
  const [relatedTaskId, setRelatedTaskId] = useState('')
  const [errors, setErrors] = useState<FormErrors>({})

  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const stagedSeqRef = useRef(1)
  const stagedFilesRef = useRef<StagedUploadFile[]>([])
  const submittedRef = useRef(false)

  useEffect(() => {
    stagedFilesRef.current = stagedFiles
  }, [stagedFiles])

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.document.addEventListener('keydown', handleKeyDown)
    return () => window.document.removeEventListener('keydown', handleKeyDown)
  }, [onClose])

  useEffect(() => {
    return () => {
      if (!submittedRef.current) {
        for (const staged of stagedFilesRef.current) {
          URL.revokeObjectURL(staged.objectUrl)
        }
      }
    }
  }, [])

  const selectableProjects = useMemo(
    () => projects.filter((item) => !item.archived || item.id === projectId),
    [projects, projectId],
  )
  const activeMembers = useMemo(
    () => teamMembers.filter((item) => !item.archived),
    [teamMembers],
  )
  const projectTasks = useMemo(
    () => tasks.filter((item) => item.projectId === projectId),
    [tasks, projectId],
  )

  const handleStageIncomingFiles = (incoming: FileList | File[]) => {
    const result = validateAndStageFiles(
      incoming,
      stagedFiles,
      stagedSeqRef.current,
    )
    stagedSeqRef.current = result.nextSeq
    setFileErrors(result.errors)
    if (result.staged.length > 0) {
      setStagedFiles((prev) => [...prev, ...result.staged])
      setErrors((prev) => {
        const next = { ...prev }
        delete next.files
        delete next.documentName
        return next
      })
    }
  }

  const handleFileInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files.length > 0) {
      handleStageIncomingFiles(event.target.files)
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    setIsDragging(false)
    if (event.dataTransfer.files && event.dataTransfer.files.length > 0) {
      handleStageIncomingFiles(event.dataTransfer.files)
    }
  }

  const handleRemoveStaged = (localId: string) => {
    setStagedFiles((prev) => {
      const target = prev.find((item) => item.localId === localId)
      if (target) {
        URL.revokeObjectURL(target.objectUrl)
      }
      return prev.filter((item) => item.localId !== localId)
    })
  }

  const handleUpdateStagedName = (localId: string, nextName: string) => {
    setStagedFiles((prev) =>
      prev.map((item) =>
        item.localId === localId ? { ...item, documentName: nextName } : item,
      ),
    )
    setErrors((prev) => {
      if (!prev.documentName) return prev
      const next = { ...prev }
      delete next.documentName
      return next
    })
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const validationErrors: FormErrors = {}

    if (stagedFiles.length === 0) {
      validationErrors.files = 'Please select at least one document file to upload.'
    } else if (stagedFiles.some((item) => !item.documentName.trim())) {
      validationErrors.documentName =
        'Every staged document must have a valid document name.'
    }

    if (!projectId) validationErrors.projectId = 'Project selection is required.'
    if (!category) validationErrors.category = 'Category is required.'
    if (!uploadedById) validationErrors.uploadedById = 'Uploader is required.'
    if (!documentDate || !isValidIsoDate(documentDate)) {
      validationErrors.documentDate = 'Please enter a valid document date.'
    }

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      return
    }

    submittedRef.current = true
    onSubmit({
      files: stagedFiles.map((item) => ({
        ...item,
        documentName: item.documentName.trim(),
      })),
      projectId,
      category,
      description: description.trim(),
      uploadedById,
      documentDate,
      tags: parseTagsInput(tagsRaw),
      relatedTaskId,
    })
  }

  const parsedTags = parseTagsInput(tagsRaw)

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#18213B]/35 p-3 sm:p-5"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="doc-upload-modal-title"
    >
      <div
        onClick={(event) => event.stopPropagation()}
        className="surface-card-elevated flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-[18px]"
      >
        <div className="flex shrink-0 items-start justify-between gap-3 border-b border-[#E7ECF3] bg-white px-5 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F0F4FF] text-[#215DE9]">
              <FileUp className="h-4.5 w-4.5" />
            </span>
            <div>
              <h2
                id="doc-upload-modal-title"
                className="text-base font-semibold text-[#18213B] sm:text-lg"
              >
                Upload Document
              </h2>
              <p className="text-xs text-[#64748B]">
                Add single or multiple project documents with metadata and tags.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close upload dialog"
            className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-[#E7ECF3] text-[#64748B] hover:bg-[#F7F9FF]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="flex flex-1 flex-col overflow-hidden"
        >
          <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4 sm:px-6 sm:py-5">
            {/* Drag & Drop File Dropzone */}
            <div
              onDragOver={(event) => {
                event.preventDefault()
                setIsDragging(true)
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              className={`rounded-2xl border-2 border-dashed p-5 text-center transition-colors ${
                isDragging
                  ? 'border-[#215DE9] bg-[#F0F4FF]'
                  : errors.files
                    ? 'border-red-300 bg-red-50/40'
                    : 'border-[#AFC5FF] bg-[#F7F9FF]/70'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept={SUPPORTED_UPLOAD_ACCEPT}
                onChange={handleFileInputChange}
                aria-label="Browse document files"
                className="hidden"
              />
              <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-[#215DE9] shadow-xs">
                <UploadCloud className="h-5 w-5" />
              </span>
              <p className="mt-2.5 text-xs font-semibold text-[#18213B] sm:text-sm">
                Drag and drop documents here, or browse from your device
              </p>
              <p className="mt-1 text-[11px] text-[#64748B]">
                Supported: PDF, DOCX, DOC, PNG, JPG/JPEG, WebP · Max size:{' '}
                <strong>{formatDocumentSize(MAX_DOCUMENT_SIZE_BYTES)}</strong> per file
              </p>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="bw-btn-secondary mt-3 inline-flex cursor-pointer items-center gap-1.5 px-4 py-2 text-xs font-medium text-[#215DE9]"
              >
                <FileUp className="h-3.5 w-3.5" />
                <span>Browse Files</span>
              </button>

              {errors.files && (
                <p className="mt-2.5 flex items-center justify-center gap-1 text-[11px] text-red-600">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                  <span>{errors.files}</span>
                </p>
              )}
            </div>

            {fileErrors.length > 0 && (
              <div className="space-y-1 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-[11px] text-red-700">
                {fileErrors.map((errMsg) => (
                  <p key={errMsg} className="flex items-start gap-1.5">
                    <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    <span>{errMsg}</span>
                  </p>
                ))}
              </div>
            )}

            {/* Staged Files List & Document Name(s) */}
            {stagedFiles.length > 0 && (
              <div className="space-y-2 rounded-xl border border-[#E7ECF3] bg-[#FAFBFD] p-3.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#18213B]">
                    Selected Files ({stagedFiles.length})
                  </span>
                  <span className="text-[11px] text-[#64748B]">
                    Edit document display titles below
                  </span>
                </div>
                <div className="max-h-48 space-y-2 overflow-y-auto">
                  {stagedFiles.map((staged) => (
                    <div
                      key={staged.localId}
                      className="flex flex-col gap-2 rounded-xl border border-[#E7ECF3] bg-white p-2.5 sm:flex-row sm:items-center"
                    >
                      <div className="flex items-center gap-2.5">
                        <DocumentFileIcon
                          fileType={staged.fileType}
                          objectUrl={staged.objectUrl}
                          altText={staged.documentName}
                          size="sm"
                        />
                        <div className="min-w-0 sm:hidden">
                          <span className="block truncate text-[11px] font-medium text-[#18213B]">
                            {staged.file.name}
                          </span>
                          <span className="text-[10px] text-[#64748B]">
                            {formatDocumentSize(staged.fileSizeBytes)}
                          </span>
                        </div>
                      </div>

                      <div className="min-w-0 flex-1 space-y-1">
                        <input
                          type="text"
                          value={staged.documentName}
                          onChange={(e) =>
                            handleUpdateStagedName(
                              staged.localId,
                              e.target.value,
                            )
                          }
                          placeholder="Document Name *"
                          aria-label={`Document name for ${staged.file.name}`}
                          className="bw-input w-full px-2.5 py-1.5 text-xs"
                        />
                        <div className="flex items-center gap-2 text-[10px] text-[#64748B]">
                          <span
                            className={`rounded-full px-2 py-0.5 font-medium ${FILE_TYPE_BADGE_CLASS[staged.fileType]}`}
                          >
                            {staged.fileType}
                          </span>
                          <span className="truncate">{staged.file.name}</span>
                          <span className="shrink-0">
                            · {formatDocumentSize(staged.fileSizeBytes)}
                          </span>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleRemoveStaged(staged.localId)}
                        aria-label={`Remove ${staged.file.name}`}
                        className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center self-end rounded-lg border border-[#E7ECF3] text-[#64748B] hover:bg-red-50 hover:text-red-600 sm:self-center"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
                {errors.documentName && (
                  <p className="flex items-center gap-1 text-[11px] text-red-600">
                    <AlertCircle className="h-3 w-3 shrink-0" />
                    <span>{errors.documentName}</span>
                  </p>
                )}
              </div>
            )}

            {/* Metadata Fields */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="doc-project"
                  className="mb-1.5 block text-xs font-medium text-[#18213B]"
                >
                  Project <span className="text-red-500">*</span>
                </label>
                <select
                  id="doc-project"
                  value={projectId}
                  disabled={Boolean(fixedProjectId)}
                  onChange={(e) => {
                    setProjectId(e.target.value)
                    setRelatedTaskId('')
                    setErrors((prev) => {
                      if (!prev.projectId) return prev
                      const next = { ...prev }
                      delete next.projectId
                      return next
                    })
                  }}
                  className="bw-input w-full px-3 py-2 text-xs disabled:bg-[#F7F9FF] disabled:text-[#64748B]"
                >
                  <option value="">Select project...</option>
                  {selectableProjects.map((proj) => (
                    <option key={proj.id} value={proj.id}>
                      {proj.name} ({proj.id})
                    </option>
                  ))}
                </select>
                {errors.projectId && (
                  <p className="mt-1 flex items-center gap-1 text-[11px] text-red-600">
                    <AlertCircle className="h-3 w-3 shrink-0" />
                    <span>{errors.projectId}</span>
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="doc-category"
                  className="mb-1.5 block text-xs font-medium text-[#18213B]"
                >
                  Category <span className="text-red-500">*</span>
                </label>
                <select
                  id="doc-category"
                  value={category}
                  onChange={(e) =>
                    setCategory(e.target.value as DocumentCategory)
                  }
                  className="bw-input w-full px-3 py-2 text-xs"
                >
                  {ALL_DOCUMENT_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="doc-uploaded-by"
                  className="mb-1.5 block text-xs font-medium text-[#18213B]"
                >
                  Uploaded By <span className="text-red-500">*</span>
                </label>
                <select
                  id="doc-uploaded-by"
                  value={uploadedById}
                  onChange={(e) => setUploadedById(e.target.value)}
                  className="bw-input w-full px-3 py-2 text-xs"
                >
                  <option value="">Select team member...</option>
                  {activeMembers.map((member) => (
                    <option key={member.id} value={member.id}>
                      {member.name} — {member.role}
                    </option>
                  ))}
                </select>
                {errors.uploadedById && (
                  <p className="mt-1 flex items-center gap-1 text-[11px] text-red-600">
                    <AlertCircle className="h-3 w-3 shrink-0" />
                    <span>{errors.uploadedById}</span>
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="doc-date"
                  className="mb-1.5 block text-xs font-medium text-[#18213B]"
                >
                  Document Date <span className="text-red-500">*</span>
                </label>
                <input
                  id="doc-date"
                  type="date"
                  value={documentDate}
                  onChange={(e) => setDocumentDate(e.target.value)}
                  className="bw-input w-full px-3 py-2 text-xs"
                />
                {errors.documentDate && (
                  <p className="mt-1 flex items-center gap-1 text-[11px] text-red-600">
                    <AlertCircle className="h-3 w-3 shrink-0" />
                    <span>{errors.documentDate}</span>
                  </p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="doc-tags"
                  className="mb-1.5 block text-xs font-medium text-[#18213B]"
                >
                  Tags <span className="text-[#64748B]">(Comma separated)</span>
                </label>
                <input
                  id="doc-tags"
                  type="text"
                  value={tagsRaw}
                  onChange={(e) => setTagsRaw(e.target.value)}
                  placeholder="e.g. IFC, Structural, PT-Slab"
                  className="bw-input w-full px-3 py-2 text-xs"
                />
                {parsedTags.length > 0 && (
                  <div className="mt-1.5 flex flex-wrap gap-1">
                    {parsedTags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full border border-[#AFC5FF]/60 bg-[#F0F4FF] px-2 py-0.5 text-[10px] font-medium text-[#215DE9]"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <label
                  htmlFor="doc-task"
                  className="mb-1.5 block text-xs font-medium text-[#18213B]"
                >
                  Related Task{' '}
                  <span className="text-[#64748B]">(Optional)</span>
                </label>
                <select
                  id="doc-task"
                  value={relatedTaskId}
                  onChange={(e) => setRelatedTaskId(e.target.value)}
                  className="bw-input w-full px-3 py-2 text-xs"
                >
                  <option value="">None</option>
                  {projectTasks.map((task) => (
                    <option key={task.id} value={task.id}>
                      {task.id} — {task.title}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="w-full">
              <label
                htmlFor="doc-description"
                className="mb-1.5 block text-xs font-medium text-[#18213B]"
              >
                Description
              </label>
              <textarea
                id="doc-description"
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Scope, revision summary, drawing sheet references, or contract notes..."
                className="bw-input min-h-[80px] w-full resize-y px-3 py-2 text-xs leading-relaxed"
              />
            </div>

            <div className="flex items-start gap-2 rounded-xl border border-[#AFC5FF]/50 bg-[#F0F4FF]/70 px-3.5 py-2.5 text-[11px] text-[#18213B]">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#215DE9]" />
              <span>
                Frontend preview notice: Selected files create temporary browser object URLs for this session and are not permanently persisted across reloads until Django backend file storage is connected.
              </span>
            </div>
          </div>

          <div className="flex shrink-0 items-center justify-end gap-2.5 border-t border-[#E7ECF3] bg-[#F7F9FF] px-5 py-3.5 sm:px-6">
            <button
              type="button"
              onClick={onClose}
              className="bw-btn-secondary cursor-pointer px-4 py-2 text-xs font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="bw-btn-primary cursor-pointer px-4 py-2 text-xs font-medium"
            >
              {stagedFiles.length > 1
                ? `Upload ${stagedFiles.length} Documents`
                : 'Upload Document'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export function DocumentUploadModal(props: DocumentUploadModalProps) {
  if (!props.isOpen) return null
  return (
    <DocumentUploadBody
      key={props.fixedProjectId ?? 'global-upload'}
      fixedProjectId={props.fixedProjectId}
      projects={props.projects}
      tasks={props.tasks}
      teamMembers={props.teamMembers}
      onClose={props.onClose}
      onSubmit={props.onSubmit}
    />
  )
}
