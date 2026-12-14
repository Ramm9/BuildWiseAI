import {
  AlertTriangle,
  Archive,
  ArchiveRestore,
  Trash2,
  X,
} from 'lucide-react'
import { useEffect } from 'react'
import type { TeamMember } from '../../types/team'

export type TeamMemberActionType = 'archive' | 'restore' | 'delete'

interface TeamMemberConfirmModalProps {
  member: TeamMember | null
  actionType: TeamMemberActionType | null
  assignedTaskCount: number
  assignedProjectCount: number
  onCancel: () => void
  onConfirm: (resolvedAction: TeamMemberActionType) => void
}

export function TeamMemberConfirmModal({
  member,
  actionType,
  assignedTaskCount,
  assignedProjectCount,
  onCancel,
  onConfirm,
}: TeamMemberConfirmModalProps) {
  useEffect(() => {
    if (!member || !actionType) return
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onCancel()
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [member, actionType, onCancel])

  if (!member || !actionType) return null

  const hasReferences = assignedTaskCount > 0 || assignedProjectCount > 0
  const isDeleteBlockedByReferences = actionType === 'delete' && hasReferences
  const isDeleteAllowed = actionType === 'delete' && !hasReferences
  const isRestore = actionType === 'restore'

  const resolvedAction: TeamMemberActionType = isDeleteBlockedByReferences
    ? 'archive'
    : actionType

  const title = isDeleteBlockedByReferences
    ? 'Deactivate Team Member Instead?'
    : isDeleteAllowed
      ? 'Delete Team Member'
      : isRestore
        ? 'Reactivate Team Member'
        : 'Deactivate Team Member'

  const description = isDeleteBlockedByReferences
    ? `${member.name} (${member.employeeId}) has ${assignedTaskCount} assigned task${assignedTaskCount === 1 ? '' : 's'} and ${assignedProjectCount} project assignment${assignedProjectCount === 1 ? '' : 's'}. Permanent deletion is blocked to preserve historical task and project references. Deactivate this member safely instead?`
    : isDeleteAllowed
      ? `Are you sure you want to permanently remove ${member.name} (${member.employeeId})? No tasks or project assignments reference this record.`
      : isRestore
        ? `Reactivate ${member.name} (${member.employeeId}) so they are selectable for new task and project assignments?`
        : `Deactivate ${member.name} (${member.employeeId})? Existing tasks and historical project assignments remain intact while preventing new assignments.`

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#18213B]/35 p-4"
      onClick={onCancel}
      role="dialog"
      aria-modal="true"
      aria-labelledby="team-confirm-modal-title"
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
                id="team-confirm-modal-title"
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

        {isDeleteBlockedByReferences && (
          <div className="mt-3.5 flex items-start gap-2 rounded-xl border border-[#FECE0A]/60 bg-[#FECE0A]/20 px-3 py-2 text-[11px] font-medium text-amber-950">
            <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span>
              Reference integrity guard: deactivating hides the member from future assignments without breaking existing tasks.
            </span>
          </div>
        )}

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
            onClick={() => onConfirm(resolvedAction)}
            className={`cursor-pointer rounded-[12px] px-4 py-2 text-xs font-medium text-white transition-colors ${
              isDeleteAllowed
                ? 'bg-red-600 hover:bg-red-700'
                : 'bw-btn-primary'
            }`}
          >
            {isDeleteAllowed
              ? 'Delete Permanently'
              : isRestore
                ? 'Reactivate Member'
                : 'Deactivate Member'}
          </button>
        </div>
      </div>
    </div>
  )
}
