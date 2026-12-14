import { Trash2, X } from 'lucide-react'
import { useEffect } from 'react'
import type { ProjectDocument } from '../../types/document'

interface DocumentConfirmModalProps {
  document: ProjectDocument | null
  onCancel: () => void
  onConfirm: () => void
}

export function DocumentConfirmModal({
  document: targetDoc,
  onCancel,
  onConfirm,
}: DocumentConfirmModalProps) {
  useEffect(() => {
    if (!targetDoc) return
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onCancel()
    }
    window.document.addEventListener('keydown', handleKeyDown)
    return () => window.document.removeEventListener('keydown', handleKeyDown)
  }, [targetDoc, onCancel])

  if (!targetDoc) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#18213B]/35 p-4"
      onClick={onCancel}
      role="dialog"
      aria-modal="true"
      aria-labelledby="doc-confirm-delete-title"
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
                id="doc-confirm-delete-title"
                className="text-base font-semibold text-[#18213B]"
              >
                Delete Document
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-[#64748B]">
                Permanently remove <strong>{targetDoc.name}</strong> ({targetDoc.id}) and all{' '}
                {targetDoc.versions.length} recorded version
                {targetDoc.versions.length === 1 ? '' : 's'} from the global library and associated project?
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

        <div className="mt-5 flex items-center justify-end gap-2.5">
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
            className="cursor-pointer rounded-[12px] bg-red-600 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-red-700"
          >
            Delete Document
          </button>
        </div>
      </div>
    </div>
  )
}
