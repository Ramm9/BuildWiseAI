import { AlertCircle, UserCheck, Users, X } from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'
import type { Project } from '../../types/project'
import type {
  ProjectAssignmentFormValues,
  TeamMember,
  TeamRole,
} from '../../types/team'
import { TeamAvatar } from './TeamAvatar'
import { ALL_TEAM_ROLES } from './teamStatusStyles'

interface AssignProjectMemberModalProps {
  isOpen: boolean
  project: Project
  availableMembers: TeamMember[]
  onClose: () => void
  onSubmit: (values: ProjectAssignmentFormValues) => void
}

interface AssignFormBodyProps {
  project: Project
  availableMembers: TeamMember[]
  onClose: () => void
  onSubmit: (values: ProjectAssignmentFormValues) => void
}

function AssignFormBody({
  project,
  availableMembers,
  onClose,
  onSubmit,
}: AssignFormBodyProps) {
  const firstMember = availableMembers[0]
  const [memberId, setMemberId] = useState(firstMember?.id ?? '')
  const [projectRole, setProjectRole] = useState<TeamRole>(
    firstMember?.role ?? 'Site Engineer',
  )
  const [notes, setNotes] = useState('')
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [onClose])

  const selectedMember = availableMembers.find((item) => item.id === memberId)

  const handleSelectMember = (nextMemberId: string) => {
    setMemberId(nextMemberId)
    setError(null)
    const found = availableMembers.find((item) => item.id === nextMemberId)
    if (found) {
      setProjectRole(found.role)
    }
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!memberId) {
      setError('Please select a team member to assign.')
      return
    }
    onSubmit({
      memberId,
      projectRole,
      notes: notes.trim(),
    })
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#18213B]/35 p-3 sm:p-5"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="assign-project-member-title"
    >
      <div
        onClick={(event) => event.stopPropagation()}
        className="surface-card-elevated w-full max-w-lg overflow-hidden rounded-[18px]"
      >
        <div className="flex items-start justify-between gap-3 border-b border-[#E7ECF3] bg-white px-5 py-4">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F0F4FF] text-[#215DE9]">
              <UserCheck className="h-4.5 w-4.5" />
            </span>
            <div>
              <h2
                id="assign-project-member-title"
                className="text-base font-semibold text-[#18213B]"
              >
                Assign Team Member
              </h2>
              <p className="text-xs text-[#64748B]">
                Add an active workforce member to {project.name} ({project.id}).
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close assignment modal"
            className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-[#E7ECF3] text-[#64748B] hover:bg-[#F7F9FF]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {availableMembers.length === 0 ? (
          <div className="p-6 text-center">
            <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-2xl bg-[#F0F4FF] text-[#215DE9]">
              <Users className="h-5 w-5" />
            </span>
            <p className="mt-3 text-sm font-semibold text-[#18213B]">
              All active members are already assigned
            </p>
            <p className="mt-1 text-xs text-[#64748B]">
              Duplicate assignments to the same project are prevented. You can add new workforce members in Team Management or update existing roles in the table below.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="bw-btn-secondary mt-4 cursor-pointer px-4 py-2 text-xs font-medium"
            >
              Close
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate>
            <div className="space-y-4 px-5 py-4">
              <div>
                <label
                  htmlFor="assign-member-select"
                  className="mb-1.5 block text-xs font-medium text-[#18213B]"
                >
                  Team Member <span className="text-red-500">*</span>
                </label>
                <select
                  id="assign-member-select"
                  value={memberId}
                  onChange={(e) => handleSelectMember(e.target.value)}
                  className="bw-input w-full px-3 py-2 text-xs"
                >
                  {availableMembers.map((member) => (
                    <option key={member.id} value={member.id}>
                      {member.name} ({member.employeeId}) — {member.role} [
                      {member.availability}]
                    </option>
                  ))}
                </select>
                {error && (
                  <p className="mt-1 flex items-center gap-1 text-[11px] text-red-600">
                    <AlertCircle className="h-3 w-3 shrink-0" />
                    <span>{error}</span>
                  </p>
                )}
              </div>

              {selectedMember && (
                <div className="flex items-center gap-3 rounded-xl border border-[#E7ECF3] bg-[#F7F9FF] px-3.5 py-2.5">
                  <TeamAvatar
                    name={selectedMember.name}
                    initials={selectedMember.initials}
                    avatarColor={selectedMember.avatarColor}
                    imageUrl={selectedMember.profileImageUrl}
                    size="sm"
                  />
                  <div className="min-w-0 flex-1 text-xs">
                    <p className="truncate font-semibold text-[#18213B]">
                      {selectedMember.name} · {selectedMember.department}
                    </p>
                    <p className="truncate text-[11px] text-[#64748B]">
                      {selectedMember.email} · {selectedMember.phone}
                    </p>
                  </div>
                </div>
              )}

              <div>
                <label
                  htmlFor="assign-project-role"
                  className="mb-1.5 block text-xs font-medium text-[#18213B]"
                >
                  Assigned Project Role <span className="text-red-500">*</span>
                </label>
                <select
                  id="assign-project-role"
                  value={projectRole}
                  onChange={(e) => setProjectRole(e.target.value as TeamRole)}
                  className="bw-input w-full px-3 py-2 text-xs"
                >
                  {ALL_TEAM_ROLES.map((role) => (
                    <option key={role} value={role}>
                      {role}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="assign-notes"
                  className="mb-1.5 block text-xs font-medium text-[#18213B]"
                >
                  Responsibility Note{' '}
                  <span className="text-[#64748B]">(Optional)</span>
                </label>
                <textarea
                  id="assign-notes"
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Scope on this project (e.g. Tower B rebar QA, HVAC ducting coordination)"
                  className="bw-input min-h-[76px] w-full resize-y px-3 py-2 text-xs"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 border-t border-[#E7ECF3] bg-[#F7F9FF] px-5 py-3.5">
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
                Assign to Project
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}

export function AssignProjectMemberModal(props: AssignProjectMemberModalProps) {
  if (!props.isOpen) return null
  return (
    <AssignFormBody
      key={`${props.project.id}-${props.availableMembers.length}`}
      project={props.project}
      availableMembers={props.availableMembers}
      onClose={props.onClose}
      onSubmit={props.onSubmit}
    />
  )
}
