import { AlertTriangle, Trash2, X } from 'lucide-react'
import { useEffect } from 'react'

interface DeleteEntityConfirmModalProps {
  isOpen: boolean
  entityType: 'task' | 'milestone'
  entityTitle: string
  entityId?: string
  linkedTaskCount?: number
  onCancel: () => void
  onConfirm: () => void
}

export function DeleteEntityConfirmModal({
  isOpen,
  entityType,
  entityTitle,
  entityId,
  linkedTaskCount = 0,
  onCancel,
  onConfirm,
}: DeleteEntityConfirmModalProps) {
  useEffect(() => {
    if (!isOpen) return
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onCancel()
      }
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, onCancel])

  if (!isOpen) return null

  const label = entityType === 'task' ? 'Task' : 'Milestone'

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#18213B]/35 p-4"
      onClick={onCancel}
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-entity-confirm-title"
    >
      <div
        onClick={(event) => event.stopPropagation()}
        className="surface-card-elevated w-full max-w-md rounded-[16px] p-5"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600">
              <Trash2 className="h-5 w-5" />
            </span>
            <div>
              <h2
                id="delete-entity-confirm-title"
                className="text-base font-semibold text-[#18213B]"
              >
                Delete {label}
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-[#64748B]">
                Are you sure you want to remove &ldquo;{entityTitle}&rdquo;
                {entityId ? ` (${entityId})` : ''}?
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onCancel}
            aria-label="Close delete confirmation"
            className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-[#E7ECF3] text-[#64748B] hover:bg-[#F7F9FF]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-3.5 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-[11px] font-medium text-red-700">
          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          <span>
            {entityType === 'milestone' && linkedTaskCount > 0
              ? `${linkedTaskCount} associated task${linkedTaskCount === 1 ? '' : 's'} will remain active with their milestone link cleared.`
              : `This ${label.toLowerCase()} will be permanently removed from the workspace.`}
          </span>
        </div>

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
            className="inline-flex cursor-pointer items-center justify-center rounded-[12px] bg-red-600 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-red-700"
          >
            Delete {label}
          </button>
        </div>
      </div>
    </div>
  )
}
