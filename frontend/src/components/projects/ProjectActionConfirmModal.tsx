import { AlertTriangle, Archive, ArchiveRestore, Trash2, X } from 'lucide-react'
import { useEffect } from 'react'
import type { Project } from '../../types/project'

export type ConfirmActionType = 'archive' | 'restore' | 'delete'

interface ProjectActionConfirmModalProps {
  project: Project | null
  actionType: ConfirmActionType | null
  onCancel: () => void
  onConfirm: () => void
}

export function ProjectActionConfirmModal({
  project,
  actionType,
  onCancel,
  onConfirm,
}: ProjectActionConfirmModalProps) {
  useEffect(() => {
    if (!project || !actionType) return
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onCancel()
      }
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [project, actionType, onCancel])

  if (!project || !actionType) return null

  const isDelete = actionType === 'delete'
  const isRestore = actionType === 'restore'

  const title = isDelete
    ? 'Delete Project'
    : isRestore
      ? 'Restore Project'
      : 'Archive Project'

  const description = isDelete
    ? `Are you sure you want to permanently remove "${project.name}" (${project.id})? This action cannot be undone from the local workspace.`
    : isRestore
      ? `Restore "${project.name}" (${project.id}) back to your active projects list?`
      : `Archive "${project.name}" (${project.id})? Archived projects remain accessible via the archived filter and are hidden from active overviews.`

  const confirmLabel = isDelete
    ? 'Delete Project'
    : isRestore
      ? 'Restore Project'
      : 'Archive Project'

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#18213B]/35 p-4"
      onClick={onCancel}
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-confirm-modal-title"
    >
      <div
        onClick={(event) => event.stopPropagation()}
        className="surface-card-elevated w-full max-w-md rounded-[16px] p-5"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <span
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                isDelete
                  ? 'bg-red-50 text-red-600'
                  : isRestore
                    ? 'bg-[#F0F4FF] text-[#215DE9]'
                    : 'bg-[#FECE0A]/25 text-amber-900'
              }`}
            >
              {isDelete ? (
                <Trash2 className="h-5 w-5" />
              ) : isRestore ? (
                <ArchiveRestore className="h-5 w-5" />
              ) : (
                <Archive className="h-5 w-5" />
              )}
            </span>
            <div>
              <h2
                id="project-confirm-modal-title"
                className="text-base font-semibold text-[#18213B]"
              >
                {title}
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-[#64748B]">
                {description}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onCancel}
            aria-label="Close confirmation dialog"
            className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-[#E7ECF3] text-[#64748B] hover:bg-[#F7F9FF]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {isDelete && (
          <div className="mt-3.5 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-[11px] font-medium text-red-700">
            <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
            <span>Project records, milestones, and activity history will be removed.</span>
          </div>
        )}

        <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onCancel}
            className="bw-btn-secondary cursor-pointer px-4 py-2 text-xs font-medium"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`inline-flex cursor-pointer items-center justify-center rounded-[12px] px-4 py-2 text-xs font-medium transition-colors ${
              isDelete
                ? 'bg-red-600 text-white hover:bg-red-700'
                : isRestore
                  ? 'bw-btn-primary'
                  : 'bg-[#18213B] text-white hover:bg-[#233054]'
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}
