import { AlertTriangle, X } from 'lucide-react'
import { useEffect } from 'react'
import type { Conversation } from '../../types/aiAssistant'

interface AssistantConfirmModalProps {
  conversation: Conversation | null
  onCancel: () => void
  onConfirm: () => void
}

export function AssistantConfirmModal({
  conversation,
  onCancel,
  onConfirm,
}: AssistantConfirmModalProps) {
  useEffect(() => {
    if (!conversation) return
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onCancel()
    }
    window.document.addEventListener('keydown', handleKeyDown)
    return () => window.document.removeEventListener('keydown', handleKeyDown)
  }, [conversation, onCancel])

  if (!conversation) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#18213B]/35 p-4"
      onClick={onCancel}
      role="dialog"
      aria-modal="true"
      aria-labelledby="assistant-confirm-modal-title"
    >
      <div
        onClick={(event) => event.stopPropagation()}
        className="surface-card-elevated w-full max-w-md overflow-hidden rounded-[18px]"
      >
        <div className="flex items-start justify-between gap-3 border-b border-[#E7ECF3] bg-white px-5 py-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600">
              <AlertTriangle className="h-5 w-5" />
            </span>
            <div>
              <h2
                id="assistant-confirm-modal-title"
                className="text-sm font-semibold text-[#18213B]"
              >
                Delete Conversation
              </h2>
              <p className="text-xs text-[#64748B]">
                Remove this conversation from workspace history
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onCancel}
            aria-label="Close confirmation dialog"
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#E7ECF3] text-[#64748B] hover:bg-[#F7F9FF]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="px-5 py-4 text-xs leading-relaxed text-[#64748B]">
          Delete{' '}
          <strong className="font-semibold text-[#18213B]">
            “{conversation.title}”
          </strong>
          ? This permanently removes all messages in this demonstration conversation from the current session.
        </div>

        <div className="flex items-center justify-end gap-2.5 border-t border-[#E7ECF3] bg-[#F7F9FF] px-5 py-3.5">
          <button
            type="button"
            onClick={onCancel}
            className="bw-btn-secondary cursor-pointer px-3.5 py-2 text-xs font-medium"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="inline-flex cursor-pointer items-center rounded-[12px] bg-red-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-red-700"
          >
            Delete Conversation
          </button>
        </div>
      </div>
    </div>
  )
}
