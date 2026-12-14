import {
  AlertTriangle,
  Archive,
  ArchiveRestore,
  Trash2,
  X,
} from 'lucide-react'
import { useEffect } from 'react'
import type { MaterialWithStock } from '../../types/material'

export type MaterialActionType = 'archive' | 'restore' | 'delete'

interface MaterialActionConfirmModalProps {
  material: MaterialWithStock | null
  actionType: MaterialActionType | null
  onCancel: () => void
  onConfirm: (resolvedAction: MaterialActionType) => void
}

export function MaterialActionConfirmModal({
  material,
  actionType,
  onCancel,
  onConfirm,
}: MaterialActionConfirmModalProps) {
  useEffect(() => {
    if (!material || !actionType) return
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onCancel()
      }
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [material, actionType, onCancel])

  if (!material || !actionType) return null

  const hasHistory = material.transactionCount > 0
  const isDeleteBlockedByHistory = actionType === 'delete' && hasHistory
  const isDeleteAllowed = actionType === 'delete' && !hasHistory
  const isRestore = actionType === 'restore'

  const title = isDeleteBlockedByHistory
    ? 'Archive Material Instead?'
    : isDeleteAllowed
      ? 'Delete Material'
      : isRestore
        ? 'Restore Material'
        : 'Archive Material'

  const description = isDeleteBlockedByHistory
    ? `"${material.name}" (${material.id}) has ${material.transactionCount} recorded stock transaction${material.transactionCount === 1 ? '' : 's'}. Deleting it is disabled so historical inventory transactions remain unbroken. You can archive it safely instead.`
    : isDeleteAllowed
      ? `Are you sure you want to permanently remove "${material.name}" (${material.id})? It has no stock transactions yet.`
      : isRestore
        ? `Restore "${material.name}" (${material.id}) to active site inventory?`
        : `Archive "${material.name}" (${material.id})? Historical stock transactions will be preserved and remain accessible.`

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#18213B]/35 p-4"
      onClick={onCancel}
      role="dialog"
      aria-modal="true"
      aria-labelledby="material-confirm-modal-title"
    >
      <div
        onClick={(event) => event.stopPropagation()}
        className="surface-card-elevated w-full max-w-md rounded-[16px] p-5"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <span
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                isDeleteAllowed
                  ? 'bg-red-50 text-red-600'
                  : isRestore
                    ? 'bg-[#F0F4FF] text-[#215DE9]'
                    : 'bg-[#FECE0A]/25 text-amber-900'
              }`}
            >
              {isDeleteAllowed ? (
                <Trash2 className="h-5 w-5" />
              ) : isRestore ? (
                <ArchiveRestore className="h-5 w-5" />
              ) : (
                <Archive className="h-5 w-5" />
              )}
            </span>
            <div>
              <h2
                id="material-confirm-modal-title"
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

        {isDeleteBlockedByHistory && (
          <div className="mt-3.5 flex items-start gap-2 rounded-xl border border-[#FECE0A]/60 bg-[#FECE0A]/20 px-3 py-2 text-[11px] font-medium text-amber-950">
            <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span>
              Transaction integrity protection: archival preserves audit history and project consumption totals.
            </span>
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

          {(!isDeleteBlockedByHistory || !material.archived) && (
            <button
              type="button"
              onClick={() =>
                onConfirm(isDeleteBlockedByHistory ? 'archive' : actionType)
              }
              className={`inline-flex cursor-pointer items-center justify-center rounded-[12px] px-4 py-2 text-xs font-medium transition-colors ${
                isDeleteAllowed
                  ? 'bg-red-600 text-white hover:bg-red-700'
                  : isRestore
                    ? 'bw-btn-primary'
                    : 'bg-[#18213B] text-white hover:bg-[#233054]'
              }`}
            >
              {isDeleteBlockedByHistory
                ? 'Archive Material'
                : isDeleteAllowed
                  ? 'Delete Material'
                  : isRestore
                    ? 'Restore Material'
                    : 'Archive Material'}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
