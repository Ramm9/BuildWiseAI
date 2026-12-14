import { AlertCircle, History, Info, UploadCloud, X } from 'lucide-react'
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
  NewDocumentVersionFormValues,
  ProjectDocument,
  StagedUploadFile,
} from '../../types/document'
import type { TeamMember } from '../../types/team'
import { DocumentFileIcon } from './DocumentFileIcon'
import {
  MAX_DOCUMENT_SIZE_BYTES,
  SUPPORTED_UPLOAD_ACCEPT,
  formatDocumentSize,
  getNextVersionNumber,
  validateAndStageFiles,
} from './documentUtils'

interface DocumentVersionModalProps {
  document: ProjectDocument | null
  teamMembers: TeamMember[]
  onClose: () => void
  onSubmit: (
    documentId: string,
    values: NewDocumentVersionFormValues,
  ) => void
}

function DocumentVersionBody({
  document: targetDoc,
  teamMembers,
  onClose,
  onSubmit,
}: {
  document: ProjectDocument
  teamMembers: TeamMember[]
  onClose: () => void
  onSubmit: (
    documentId: string,
    values: NewDocumentVersionFormValues,
  ) => void
}) {
  const activeMembers = useMemo(
    () => teamMembers.filter((item) => !item.archived),
    [teamMembers],
  )
  const [stagedFile, setStagedFile] = useState<StagedUploadFile | null>(null)
  const [fileError, setFileError] = useState<string | null>(null)
  const [uploadedById, setUploadedById] = useState(activeMembers[0]?.id ?? '')
  const [versionNotes, setVersionNotes] = useState('')
  const [formError, setFormError] = useState<string | null>(null)
  const [isDragging, setIsDragging] = useState(false)

  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const seqRef = useRef(1)
  const stagedRef = useRef<StagedUploadFile | null>(null)
  const submittedRef = useRef(false)

  useEffect(() => {
    stagedRef.current = stagedFile
  }, [stagedFile])

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.document.addEventListener('keydown', handleKeyDown)
    return () => window.document.removeEventListener('keydown', handleKeyDown)
  }, [onClose])

  useEffect(() => {
    return () => {
      if (!submittedRef.current && stagedRef.current) {
        URL.revokeObjectURL(stagedRef.current.objectUrl)
      }
    }
  }, [])

  const nextVersionNumber = getNextVersionNumber(targetDoc.currentVersion)

  const stageSingleFile = (files: FileList | File[]) => {
    const first = Array.from(files).slice(0, 1)
    if (first.length === 0) return
    const result = validateAndStageFiles(first, [], seqRef.current)
    seqRef.current = result.nextSeq
    if (result.errors.length > 0) {
      setFileError(result.errors[0])
      return
    }
    if (result.staged[0]) {
      if (stagedFile) URL.revokeObjectURL(stagedFile.objectUrl)
      setStagedFile(result.staged[0])
      setFileError(null)
      setFormError(null)
    }
  }

  const handleInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    if (event.target.files) {
      stageSingleFile(event.target.files)
    }
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    setIsDragging(false)
    if (event.dataTransfer.files) {
      stageSingleFile(event.dataTransfer.files)
    }
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!stagedFile) {
      setFileError('Please select a replacement file for the new version.')
      return
    }
    if (!uploadedById) {
      setFormError('Please select who uploaded this version.')
      return
    }
    if (!versionNotes.trim()) {
      setFormError('Please describe the changes in this new version.')
      return
    }

    submittedRef.current = true
    onSubmit(targetDoc.id, {
      file: stagedFile,
      uploadedById,
      versionNotes: versionNotes.trim(),
    })
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#18213B]/35 p-3 sm:p-5"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="doc-version-modal-title"
    >
      <div
        onClick={(event) => event.stopPropagation()}
        className="surface-card-elevated flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-[18px]"
      >
        <div className="flex shrink-0 items-start justify-between gap-3 border-b border-[#E7ECF3] bg-white px-5 py-4">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F0F4FF] text-[#215DE9]">
              <History className="h-4.5 w-4.5" />
            </span>
            <div className="min-w-0">
              <h2
                id="doc-version-modal-title"
                className="text-base font-semibold text-[#18213B]"
              >
                Upload New Version
              </h2>
              <p className="truncate text-xs text-[#64748B]">
                {targetDoc.name} · v{targetDoc.currentVersion} → v
                {nextVersionNumber}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close new version dialog"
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
          <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4">
            <div
              onDragOver={(e) => {
                e.preventDefault()
                setIsDragging(true)
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              className={`rounded-2xl border-2 border-dashed p-4 text-center transition-colors ${
                isDragging
                  ? 'border-[#215DE9] bg-[#F0F4FF]'
                  : fileError
                    ? 'border-red-300 bg-red-50/40'
                    : 'border-[#AFC5FF] bg-[#F7F9FF]/70'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept={SUPPORTED_UPLOAD_ACCEPT}
                onChange={handleInputChange}
                className="hidden"
              />
              <UploadCloud className="mx-auto h-6 w-6 text-[#215DE9]" />
              <p className="mt-2 text-xs font-semibold text-[#18213B]">
                Drop revised file here, or click to select
              </p>
              <p className="mt-0.5 text-[11px] text-[#64748B]">
                PDF, DOCX, DOC, PNG, JPG/JPEG, WebP · Max{' '}
                {formatDocumentSize(MAX_DOCUMENT_SIZE_BYTES)}
              </p>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="bw-btn-secondary mt-2.5 inline-flex cursor-pointer items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#215DE9]"
              >
                Choose File
              </button>
            </div>

            {fileError && (
              <p className="flex items-center gap-1 text-[11px] text-red-600">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                <span>{fileError}</span>
              </p>
            )}

            {stagedFile && (
              <div className="flex items-center gap-3 rounded-xl border border-[#E7ECF3] bg-white p-3 text-xs">
                <DocumentFileIcon
                  fileType={stagedFile.fileType}
                  objectUrl={stagedFile.objectUrl}
                  altText={stagedFile.file.name}
                  size="sm"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold text-[#18213B]">
                    {stagedFile.file.name}
                  </p>
                  <p className="text-[11px] text-[#64748B]">
                    {stagedFile.fileType} ·{' '}
                    {formatDocumentSize(stagedFile.fileSizeBytes)} · Target v
                    {nextVersionNumber}
                  </p>
                </div>
              </div>
            )}

            <div>
              <label
                htmlFor="ver-uploaded-by"
                className="mb-1.5 block text-xs font-medium text-[#18213B]"
              >
                Uploaded By <span className="text-red-500">*</span>
              </label>
              <select
                id="ver-uploaded-by"
                value={uploadedById}
                onChange={(e) => setUploadedById(e.target.value)}
                className="bw-input w-full px-3 py-2 text-xs"
              >
                {activeMembers.map((member) => (
                  <option key={member.id} value={member.id}>
                    {member.name} — {member.role}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="ver-notes"
                className="mb-1.5 block text-xs font-medium text-[#18213B]"
              >
                Version Notes <span className="text-red-500">*</span>
              </label>
              <textarea
                id="ver-notes"
                rows={3}
                value={versionNotes}
                onChange={(e) => {
                  setVersionNotes(e.target.value)
                  setFormError(null)
                }}
                placeholder="Summarize what changed in this revision (e.g. Updated structural slab thickness on Grid D)..."
                className="bw-input min-h-[84px] w-full resize-y px-3 py-2 text-xs leading-relaxed"
              />
              {formError && (
                <p className="mt-1 flex items-center gap-1 text-[11px] text-red-600">
                  <AlertCircle className="h-3 w-3 shrink-0" />
                  <span>{formError}</span>
                </p>
              )}
            </div>

            <div className="flex items-start gap-2 rounded-xl border border-[#AFC5FF]/50 bg-[#F0F4FF]/70 px-3 py-2 text-[11px] text-[#18213B]">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#215DE9]" />
              <span>
                All previous versions (v{targetDoc.currentVersion} and earlier) remain preserved in version history. Permanent storage will be backed by Django later.
              </span>
            </div>
          </div>

          <div className="flex shrink-0 items-center justify-end gap-2.5 border-t border-[#E7ECF3] bg-[#F7F9FF] px-5 py-3.5">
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
              Save Version v{nextVersionNumber}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export function DocumentVersionModal(props: DocumentVersionModalProps) {
  if (!props.document) return null
  return (
    <DocumentVersionBody
      key={props.document.id}
      document={props.document}
      teamMembers={props.teamMembers}
      onClose={props.onClose}
      onSubmit={props.onSubmit}
    />
  )
}
