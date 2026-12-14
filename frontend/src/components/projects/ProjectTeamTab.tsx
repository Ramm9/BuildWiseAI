import {
  ClipboardList,
  Eye,
  Mail,
  Phone,
  Plus,
  Trash2,
  UserCheck,
  UserMinus,
  Users,
  X,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import type { Project } from '../../types/project'
import type { Task } from '../../types/task'
import type {
  ProjectAssignmentFormValues,
  ProjectTeamAssignment,
  TeamActivityRecord,
  TeamMember,
  TeamMemberFormValues,
  TeamRole,
} from '../../types/team'
import { formatDisplayDate } from './projectStatusStyles'
import {
  STICKY_COL1_BASE,
  STICKY_COL2_BASE,
  getStickyRowSurface,
} from '../shared/tableStickyStyles'
import { AssignProjectMemberModal } from '../team/AssignProjectMemberModal'
import { TeamAvatar } from '../team/TeamAvatar'
import { TeamMemberConfirmModal } from '../team/TeamMemberConfirmModal'
import { TeamMemberDetailsModal } from '../team/TeamMemberDetailsModal'
import { TeamMemberFormModal } from '../team/TeamMemberFormModal'
import {
  ALL_TEAM_ROLES,
  AVAILABILITY_BADGE_CLASS,
  AVAILABILITY_DOT_CLASS,
} from '../team/teamStatusStyles'

interface ProjectTeamTabProps {
  project: Project
  allProjects: Project[]
  teamMembers: TeamMember[]
  allAssignments: ProjectTeamAssignment[]
  tasks: Task[]
  teamActivities: TeamActivityRecord[]
  onAssignMember: (
    projectId: string,
    values: ProjectAssignmentFormValues,
  ) => void
  onUpdateAssignmentRole: (assignmentId: string, projectRole: TeamRole) => void
  onRemoveAssignment: (assignmentId: string) => void
  onEditMember: (memberId: string, values: TeamMemberFormValues) => void
  onToggleArchiveMember: (memberId: string) => void
}

export function ProjectTeamTab({
  project,
  allProjects,
  teamMembers,
  allAssignments,
  tasks,
  teamActivities,
  onAssignMember,
  onUpdateAssignmentRole,
  onRemoveAssignment,
  onEditMember,
  onToggleArchiveMember,
}: ProjectTeamTabProps) {
  const [assignModalOpen, setAssignModalOpen] = useState(false)
  const [selectedMemberId, setSelectedMemberId] = useState<string | null>(null)
  const [editingMember, setEditingMember] = useState<TeamMember | null>(null)
  const [archiveTarget, setArchiveTarget] = useState<TeamMember | null>(null)
  const [pendingRemove, setPendingRemove] = useState<{
    assignment: ProjectTeamAssignment
    member: TeamMember
  } | null>(null)

  const memberById = useMemo(
    () => new Map(teamMembers.map((item) => [item.id, item])),
    [teamMembers],
  )

  const projectAssignments = useMemo(
    () => allAssignments.filter((item) => item.projectId === project.id),
    [allAssignments, project.id],
  )

  const assignedEntries = useMemo(() => {
    return projectAssignments
      .map((assignment) => {
        const member = memberById.get(assignment.memberId)
        if (!member) return null
        const memberProjectTasks = tasks.filter(
          (task) =>
            task.projectId === project.id && task.assigneeId === member.id,
        )
        const openTasks = memberProjectTasks.filter(
          (task) => task.status !== 'Completed',
        ).length
        return {
          assignment,
          member,
          totalProjectTasks: memberProjectTasks.length,
          openProjectTasks: openTasks,
        }
      })
      .filter(
        (
          item,
        ): item is {
          assignment: ProjectTeamAssignment
          member: TeamMember
          totalProjectTasks: number
          openProjectTasks: number
        } => Boolean(item),
      )
  }, [projectAssignments, memberById, tasks, project.id])

  const assignedMemberIds = useMemo(
    () => new Set(projectAssignments.map((item) => item.memberId)),
    [projectAssignments],
  )

  const availableMembersToAssign = useMemo(
    () =>
      teamMembers.filter(
        (member) => !member.archived && !assignedMemberIds.has(member.id),
      ),
    [teamMembers, assignedMemberIds],
  )

  const availableOnRosterCount = assignedEntries.filter(
    (entry) => entry.member.availability === 'Available',
  ).length
  const totalAssignedProjectTasks = assignedEntries.reduce(
    (sum, entry) => sum + entry.totalProjectTasks,
    0,
  )

  const selectedMember = useMemo(
    () => teamMembers.find((item) => item.id === selectedMemberId) ?? null,
    [teamMembers, selectedMemberId],
  )

  return (
    <div role="tabpanel" className="space-y-4">
      {/* Header + Primary Assign Action */}
      <section className="surface-card p-4 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-semibold text-[#18213B]">
              Project Team Assignments
            </h2>
            <p className="mt-0.5 text-xs text-[#64748B]">
              Personnel assigned specifically to {project.name} ({project.id}). Prevented against duplicate site assignments.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setAssignModalOpen(true)}
            className="bw-btn-primary inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 px-4 py-2 text-xs font-medium"
          >
            <Plus className="h-4 w-4" />
            <span>Assign Team Member</span>
          </button>
        </div>

        {/* Project Staffing Summary Cards */}
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-[#E7ECF3] bg-[#F7F9FF] p-3.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-medium text-[#64748B]">
                Assigned Members
              </span>
              <Users className="h-4 w-4 text-[#215DE9]" />
            </div>
            <p className="mt-1.5 text-xl font-semibold text-[#18213B]">
              {assignedEntries.length}
            </p>
            <p className="text-[11px] text-[#64748B]">
              Active personnel assigned to project
            </p>
          </div>

          <div className="rounded-xl border border-[#E7ECF3] bg-white p-3.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-medium text-[#64748B]">
                Available on Project Roster
              </span>
              <UserCheck className="h-4 w-4 text-emerald-700" />
            </div>
            <p className="mt-1.5 text-xl font-semibold text-emerald-700">
              {availableOnRosterCount}
            </p>
            <p className="text-[11px] text-[#64748B]">
              {assignedEntries.length - availableOnRosterCount} busy or on leave
            </p>
          </div>

          <div className="rounded-xl border border-[#E7ECF3] bg-white p-3.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-medium text-[#64748B]">
                Assigned Tasks on Site
              </span>
              <ClipboardList className="h-4 w-4 text-[#215DE9]" />
            </div>
            <p className="mt-1.5 text-xl font-semibold text-[#18213B]">
              {totalAssignedProjectTasks}
            </p>
            <p className="text-[11px] text-[#64748B]">
              Linked across assigned roster members
            </p>
          </div>
        </div>
      </section>

      {/* Roster Table */}
      <section className="surface-card p-4 sm:p-5">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[960px] border-separate border-spacing-0 text-left">
            <thead>
              <tr className="text-[11px] font-semibold uppercase tracking-wide text-[#64748B] [&>th]:border-b [&>th]:border-[#E7ECF3] [&>th]:bg-white">
                <th className={`${STICKY_COL1_BASE['104']} py-2.5 pl-3 pr-2 sm:z-20`}>
                  Employee ID
                </th>
                <th
                  className={`w-[220px] min-w-[210px] max-w-[240px] px-3 py-2.5 sm:z-20 ${STICKY_COL2_BASE['104']}`}
                >
                  Team Member
                </th>
                <th className="px-3 py-2.5">Project Role</th>
                <th className="px-3 py-2.5">Department</th>
                <th className="px-3 py-2.5">Contact Info</th>
                <th className="px-3 py-2.5">Project Tasks</th>
                <th className="px-3 py-2.5">Availability</th>
                <th
                  className="w-[100px] min-w-[100px] py-2.5 pl-2 pr-3 text-right sm:sticky sm:right-0 sm:z-20 sm:border-l sm:border-l-[#E7ECF3] sm:shadow-[-4px_0_8px_-4px_rgba(24,33,59,0.08)]"
                >
                  Actions
                </th>
              </tr>
            </thead>

            <tbody className="text-xs [&>tr>td]:border-b [&>tr>td]:border-[#E7ECF3]">
              {assignedEntries.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-10 text-center">
                    <div className="mx-auto flex max-w-sm flex-col items-center gap-2">
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F0F4FF] text-[#215DE9]">
                        <Users className="h-5 w-5" />
                      </span>
                      <p className="text-sm font-semibold text-[#18213B]">
                        No team members assigned to this project yet
                      </p>
                      <p className="text-xs text-[#64748B]">
                        Assign engineers, project managers, and supervisors to coordinate responsibilities on {project.name}.
                      </p>
                      <button
                        type="button"
                        onClick={() => setAssignModalOpen(true)}
                        className="bw-btn-primary mt-1 inline-flex cursor-pointer items-center gap-1.5 px-3.5 py-2 text-xs font-medium"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        <span>Assign Team Member</span>
                      </button>
                    </div>
                  </td>
                </tr>
              ) : (
                assignedEntries.map(
                  ({ assignment, member, totalProjectTasks, openProjectTasks }) => {
                    const surface = getStickyRowSurface(
                      member.archived ? 'muted' : 'default',
                    )

                    return (
                      <tr
                        key={assignment.id}
                        className={`group/row transition-colors duration-150 ${surface.rowBg}`}
                      >
                        <td
                          className={`whitespace-nowrap py-3 pl-3 pr-2 sm:z-10 ${STICKY_COL1_BASE['104']} ${surface.stickyBg}`}
                        >
                          <button
                            type="button"
                            onClick={() => setSelectedMemberId(member.id)}
                            className="cursor-pointer font-semibold text-[#215DE9] hover:underline"
                          >
                            {member.employeeId}
                          </button>
                        </td>

                        <td
                          className={`w-[220px] min-w-[210px] max-w-[240px] px-3 py-3 sm:z-10 ${STICKY_COL2_BASE['104']} ${surface.stickyBg}`}
                        >
                          <button
                            type="button"
                            onClick={() => setSelectedMemberId(member.id)}
                            className="group flex w-full min-w-0 cursor-pointer items-center gap-2.5 text-left"
                          >
                            <TeamAvatar
                              name={member.name}
                              initials={member.initials}
                              avatarColor={member.avatarColor}
                              imageUrl={member.profileImageUrl}
                              size="sm"
                            />
                            <div className="min-w-0 flex-1">
                              <span className="line-clamp-1 font-semibold text-[#18213B] group-hover:text-[#215DE9]">
                                {member.name}
                              </span>
                              <span className="block truncate text-[11px] text-[#64748B]">
                                Assigned {formatDisplayDate(assignment.assignedDate)}
                              </span>
                            </div>
                          </button>
                        </td>

                        <td className="whitespace-nowrap px-3 py-3">
                          <select
                            value={assignment.projectRole}
                            onChange={(e) =>
                              onUpdateAssignmentRole(
                                assignment.id,
                                e.target.value as TeamRole,
                              )
                            }
                            aria-label={`Project role for ${member.name}`}
                            className="bw-input h-8 w-auto min-w-[165px] px-2.5 py-1 text-xs font-medium text-[#18213B]"
                          >
                            {ALL_TEAM_ROLES.map((role) => (
                              <option key={role} value={role}>
                                {role}
                              </option>
                            ))}
                          </select>
                        </td>

                        <td className="whitespace-nowrap px-3 py-3 text-[#64748B]">
                          {member.department}
                        </td>

                        <td className="whitespace-nowrap px-3 py-3 text-[11px] text-[#64748B]">
                          <div className="flex items-center gap-1.5 text-[#18213B]">
                            <Mail className="h-3 w-3 shrink-0 text-[#64748B]" />
                            <span>{member.email}</span>
                          </div>
                          <div className="mt-0.5 flex items-center gap-1.5">
                            <Phone className="h-3 w-3 shrink-0 text-[#64748B]" />
                            <span>{member.phone}</span>
                          </div>
                        </td>

                        <td className="whitespace-nowrap px-3 py-3">
                          <span className="inline-flex items-center gap-1 rounded-lg border border-[#E7ECF3] bg-[#F7F9FF] px-2.5 py-0.5 text-[11px] font-medium text-[#18213B]">
                            {totalProjectTasks} task
                            {totalProjectTasks === 1 ? '' : 's'}
                            {openProjectTasks > 0
                              ? ` (${openProjectTasks} open)`
                              : ''}
                          </span>
                        </td>

                        <td className="whitespace-nowrap px-3 py-3">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-medium ${AVAILABILITY_BADGE_CLASS[member.availability]}`}
                          >
                            <span
                              className={`h-1.5 w-1.5 rounded-full ${AVAILABILITY_DOT_CLASS[member.availability]}`}
                            />
                            {member.availability}
                          </span>
                        </td>

                        <td
                          className={`w-[100px] min-w-[100px] whitespace-nowrap py-3 pl-2 pr-3 text-right sm:sticky sm:right-0 sm:z-10 sm:border-l sm:border-l-[#E7ECF3] sm:shadow-[-4px_0_8px_-4px_rgba(24,33,59,0.08)] ${surface.stickyBg}`}
                        >
                          <div className="inline-flex items-center justify-end gap-1">
                            <button
                              type="button"
                              onClick={() => setSelectedMemberId(member.id)}
                              title="View Member Details"
                              aria-label={`View details for ${member.name}`}
                              className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border border-[#E7ECF3] bg-white text-[#215DE9] hover:bg-[#F0F4FF]"
                            >
                              <Eye className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setPendingRemove({ assignment, member })
                              }
                              title="Remove from Project"
                              aria-label={`Remove ${member.name} from project`}
                              className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border border-[#E7ECF3] bg-white text-red-600 hover:bg-red-50"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    )
                  },
                )
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Assign Member Modal */}
      <AssignProjectMemberModal
        isOpen={assignModalOpen}
        project={project}
        availableMembers={availableMembersToAssign}
        onClose={() => setAssignModalOpen(false)}
        onSubmit={(values) => {
          onAssignMember(project.id, values)
          setAssignModalOpen(false)
        }}
      />

      {/* Member Profile Details Modal */}
      <TeamMemberDetailsModal
        member={selectedMember}
        projects={allProjects}
        assignments={allAssignments}
        tasks={tasks}
        teamActivities={teamActivities}
        onClose={() => setSelectedMemberId(null)}
        onEdit={(target) => setEditingMember(target)}
        onRequestArchiveToggle={(target) => setArchiveTarget(target)}
      />

      <TeamMemberConfirmModal
        member={archiveTarget}
        actionType={
          archiveTarget ? (archiveTarget.archived ? 'restore' : 'archive') : null
        }
        assignedTaskCount={
          archiveTarget
            ? tasks.filter((task) => task.assigneeId === archiveTarget.id).length
            : 0
        }
        assignedProjectCount={
          archiveTarget
            ? allAssignments.filter((item) => item.memberId === archiveTarget.id)
                .length
            : 0
        }
        onCancel={() => setArchiveTarget(null)}
        onConfirm={() => {
          if (archiveTarget) {
            onToggleArchiveMember(archiveTarget.id)
          }
          setArchiveTarget(null)
        }}
      />

      {/* Quick Profile Edit Modal from Project Team Tab */}
      <TeamMemberFormModal
        isOpen={Boolean(editingMember)}
        mode="edit"
        initialMember={editingMember}
        existingMembers={teamMembers}
        onClose={() => setEditingMember(null)}
        onSubmit={(values) => {
          if (editingMember) {
            onEditMember(editingMember.id, values)
          }
          setEditingMember(null)
        }}
      />

      {/* Confirm Remove Assignment Dialog */}
      {pendingRemove && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#18213B]/35 p-4"
          onClick={() => setPendingRemove(null)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="remove-assignment-title"
        >
          <div
            onClick={(event) => event.stopPropagation()}
            className="surface-card-elevated w-full max-w-md rounded-[16px] p-5"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600">
                  <UserMinus className="h-5 w-5" />
                </span>
                <div>
                  <h3
                    id="remove-assignment-title"
                    className="text-base font-semibold text-[#18213B]"
                  >
                    Remove Project Assignment
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#64748B]">
                    Remove <strong>{pendingRemove.member.name}</strong> (
                    {pendingRemove.assignment.projectRole}) from{' '}
                    <strong>{project.name}</strong>? Their employee profile and historical task records will remain preserved.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setPendingRemove(null)}
                aria-label="Close confirmation"
                className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-[#E7ECF3] text-[#64748B] hover:bg-[#F7F9FF]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setPendingRemove(null)}
                className="bw-btn-secondary cursor-pointer px-4 py-2 text-xs font-medium"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  onRemoveAssignment(pendingRemove.assignment.id)
                  setPendingRemove(null)
                }}
                className="cursor-pointer rounded-[12px] bg-red-600 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-red-700"
              >
                Remove from Project
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
