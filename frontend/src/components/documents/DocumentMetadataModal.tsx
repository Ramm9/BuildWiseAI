import { AlertCircle, Pencil, X } from 'lucide-react'
import { useEffect, useMemo, useState, type FormEvent } from 'react'
import type {
  DocumentCategory,
  DocumentMetadataFormValues,
  ProjectDocument,
} from '../../types/document'
import type { Project } from '../../types/project'
import type { Task } from '../../types/task'
import { ALL_DOCUMENT_CATEGORIES, parseTagsInput } from './documentUtils'

interface DocumentMetadataModalProps {
  document: ProjectDocument | null
  projects: Project[]
  tasks: Task[]
  onClose: () => void
  onSubmit: (documentId: string, values: DocumentMetadataFormValues) => void
}

interface FormErrors {
  name?: string
  projectId?: string
  documentDate?: string
}

function MetadataFormBody({
  document: targetDoc,
  projects,
  tasks,
  onClose,
  onSubmit,
}: {
  document: ProjectDocument
  projects: Project[]
  tasks: Task[]
  onClose: () => void
  onSubmit: (documentId: string, values: DocumentMetadataFormValues) => void
}) {
  const [name, setName] = useState(targetDoc.name)
  const [projectId, setProjectId] = useState(targetDoc.projectId)
  const [category, setCategory] = useState<DocumentCategory>(targetDoc.category)
  const [documentDate, setDocumentDate] = useState(targetDoc.documentDate)
  const [description, setDescription] = useState(targetDoc.description)
  const [tagsRaw, setTagsRaw] = useState(targetDoc.tags.join(', '))
  const [relatedTaskId, setRelatedTaskId] = useState(
    targetDoc.relatedTaskId ?? '',
  )
  const [errors, setErrors] = useState<FormErrors>({})

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.document.addEventListener('keydown', handleKeyDown)
    return () => window.document.removeEventListener('keydown', handleKeyDown)
  }, [onClose])

  const selectableProjects = useMemo(
    () => projects.filter((item) => !item.archived || item.id === projectId),
    [projects, projectId],
  )

  const projectTasks = useMemo(
    () => tasks.filter((item) => item.projectId === projectId),
    [tasks, projectId],
  )

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const nextErrors: FormErrors = {}
    if (!name.trim()) nextErrors.name = 'Document name is required.'
    if (!projectId) nextErrors.projectId = 'Project is required.'
    if (!/^\d{4}-\d{2}-\d{2}$/.test(documentDate)) {
      nextErrors.documentDate = 'Enter a valid document date.'
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }

    onSubmit(targetDoc.id, {
      name: name.trim(),
      projectId,
      category,
      description: description.trim(),
      documentDate,
      tags: parseTagsInput(tagsRaw),
      relatedTaskId,
    })
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#18213B]/35 p-3 sm:p-5"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="doc-metadata-modal-title"
    >
      <div
        onClick={(event) => event.stopPropagation()}
        className="surface-card-elevated flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-[18px]"
      >
        <div className="flex shrink-0 items-start justify-between gap-3 border-b border-[#E7ECF3] bg-white px-5 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F0F4FF] text-[#215DE9]">
              <Pencil className="h-4.5 w-4.5" />
            </span>
            <div>
              <h2
                id="doc-metadata-modal-title"
                className="text-base font-semibold text-[#18213B]"
              >
                Edit Document Metadata
              </h2>
              <p className="text-xs text-[#64748B]">
                Update classification and associations for {targetDoc.id}.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close edit metadata dialog"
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
            <div className="w-full">
              <label
                htmlFor="meta-doc-name"
                className="mb-1.5 block text-xs font-medium text-[#18213B]"
              >
                Document Name <span className="text-red-500">*</span>
              </label>
              <input
                id="meta-doc-name"
                type="text"
                value={name}
                onChange={(e) => {
                  setName(e.target.value)
                  setErrors((prev) => ({ ...prev, name: undefined }))
                }}
                className="bw-input w-full px-3 py-2 text-xs"
              />
              {errors.name && (
                <p className="mt-1 flex items-center gap-1 text-[11px] text-red-600">
                  <AlertCircle className="h-3 w-3 shrink-0" />
                  <span>{errors.name}</span>
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="meta-doc-project"
                  className="mb-1.5 block text-xs font-medium text-[#18213B]"
                >
                  Project <span className="text-red-500">*</span>
                </label>
                <select
                  id="meta-doc-project"
                  value={projectId}
                  onChange={(e) => {
                    setProjectId(e.target.value)
                    setRelatedTaskId('')
                  }}
                  className="bw-input w-full px-3 py-2 text-xs"
                >
                  {selectableProjects.map((proj) => (
                    <option key={proj.id} value={proj.id}>
                      {proj.name} ({proj.id})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="meta-doc-category"
                  className="mb-1.5 block text-xs font-medium text-[#18213B]"
                >
                  Category <span className="text-red-500">*</span>
                </label>
                <select
                  id="meta-doc-category"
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
                  htmlFor="meta-doc-date"
                  className="mb-1.5 block text-xs font-medium text-[#18213B]"
                >
                  Document Date <span className="text-red-500">*</span>
                </label>
                <input
                  id="meta-doc-date"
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

              <div>
                <label
                  htmlFor="meta-doc-task"
                  className="mb-1.5 block text-xs font-medium text-[#18213B]"
                >
                  Related Task{' '}
                  <span className="text-[#64748B]">(Optional)</span>
                </label>
                <select
                  id="meta-doc-task"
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
                htmlFor="meta-doc-tags"
                className="mb-1.5 block text-xs font-medium text-[#18213B]"
              >
                Tags <span className="text-[#64748B]">(Comma separated)</span>
              </label>
              <input
                id="meta-doc-tags"
                type="text"
                value={tagsRaw}
                onChange={(e) => setTagsRaw(e.target.value)}
                className="bw-input w-full px-3 py-2 text-xs"
              />
            </div>

            <div className="w-full">
              <label
                htmlFor="meta-doc-desc"
                className="mb-1.5 block text-xs font-medium text-[#18213B]"
              >
                Description
              </label>
              <textarea
                id="meta-doc-desc"
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="bw-input min-h-[84px] w-full resize-y px-3 py-2 text-xs leading-relaxed"
              />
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
              Save Metadata
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export function DocumentMetadataModal(props: DocumentMetadataModalProps) {
  if (!props.document) return null
  return (
    <MetadataFormBody
      key={props.document.id}
      document={props.document}
      projects={props.projects}
      tasks={props.tasks}
      onClose={props.onClose}
      onSubmit={props.onSubmit}
    />
  )
}
