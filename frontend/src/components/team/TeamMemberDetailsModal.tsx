import {
  Activity,
  Archive,
  ArchiveRestore,
  Briefcase,
  Building2,
  Calendar,
  CheckCircle2,
  ClipboardList,
  FolderKanban,
  Mail,
  MapPin,
  Pencil,
  Phone,
  X,
} from 'lucide-react'
import { useEffect, useMemo } from 'react'
import type { Project } from '../../types/project'
import type { Task } from '../../types/task'
import type {
  ProjectTeamAssignment,
  TeamActivityRecord,
  TeamMember,
} from '../../types/team'
import {
  STATUS_BADGE_CLASS,
  formatDisplayDate,
} from '../projects/projectStatusStyles'
import { TeamAvatar } from './TeamAvatar'
import {
  AVAILABILITY_BADGE_CLASS,
  AVAILABILITY_DOT_CLASS,
  getMemberTaskStats,
} from './teamStatusStyles'

interface TeamMemberDetailsModalProps {
  member: TeamMember | null
  projects: Project[]
  assignments: ProjectTeamAssignment[]
  tasks: Task[]
  teamActivities: TeamActivityRecord[]
  onClose: () => void
  onEdit: (member: TeamMember) => void
  onRequestArchiveToggle: (member: TeamMember) => void
  onOpenProjectDetails?: (projectId: string) => void
}

interface CombinedActivityItem {
  id: string
  title: string
  description: string
  timestamp: string
  category: 'team' | 'task'
}

export function TeamMemberDetailsModal({
  member,
  projects,
  assignments,
  tasks,
  teamActivities,
  onClose,
  onEdit,
  onRequestArchiveToggle,
  onOpenProjectDetails,
}: TeamMemberDetailsModalProps) {
  useEffect(() => {
    if (!member) return
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [member, onClose])

  const projectMap = useMemo(
    () => new Map(projects.map((item) => [item.id, item])),
    [projects],
  )

  const memberAssignments = useMemo(() => {
    if (!member) return []
    return assignments
      .filter((item) => item.memberId === member.id)
      .map((assignment) => {
        const project = projectMap.get(assignment.projectId)
        const taskCount = tasks.filter(
          (task) =>
            task.projectId === assignment.projectId &&
            task.assigneeId === member.id,
        ).length
        return { assignment, project, taskCount }
      })
      .filter(
        (
          entry,
        ): entry is {
          assignment: ProjectTeamAssignment
          project: Project
          taskCount: number
        } => Boolean(entry.project),
      )
  }, [member, assignments, projectMap, tasks])

  const taskStats = useMemo(() => {
    if (!member) {
      return { total: 0, pending: 0, inProgress: 0, completed: 0 }
    }
    return getMemberTaskStats(member.id, tasks)
  }, [member, tasks])

  const recentActivities = useMemo<CombinedActivityItem[]>(() => {
    if (!member) return []
    const teamItems: CombinedActivityItem[] = teamActivities
      .filter((item) => item.memberId === member.id)
      .map((item) => ({
        id: item.id,
        title: item.title,
        description: item.description,
        timestamp: item.timestamp,
        category: 'team',
      }))

    const taskItems: CombinedActivityItem[] = tasks
      .filter((task) => task.assigneeId === member.id)
      .flatMap((task) => {
        const baseEvent: CombinedActivityItem = {
          id: `derived-${task.id}`,
          title:
            task.status === 'Completed'
              ? `Task completed · ${task.id}`
              : `Task assigned · ${task.id}`,
          description: `${task.title} (${task.status})`,
          timestamp: formatDisplayDate(task.startDate),
          category: 'task',
        }
        const latestActivity = task.activities[0]
        if (!latestActivity) return [baseEvent]
        return [
          {
            id: `task-act-${task.id}-${latestActivity.id}`,
            title: `${latestActivity.title} · ${task.id}`,
            description: `${task.title} — ${latestActivity.description}`,
            timestamp: latestActivity.timestamp,
            category: 'task',
          },
        ]
      })

    return [...teamItems, ...taskItems].slice(0, 8)
  }, [member, teamActivities, tasks])

  if (!member) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#18213B]/35 p-3 sm:p-5"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="team-member-details-title"
    >
      <div
        onClick={(event) => event.stopPropagation()}
        className="surface-card-elevated flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-[18px]"
      >
        {/* Modal Header */}
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E7ECF3] bg-white px-5 py-4 sm:px-6">
          <div className="flex items-center gap-3.5">
            <TeamAvatar
              name={member.name}
              initials={member.initials}
              avatarColor={member.avatarColor}
              imageUrl={member.profileImageUrl}
              size="lg"
            />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2
                  id="team-member-details-title"
                  className="text-base font-semibold text-[#18213B] sm:text-lg"
                >
                  {member.name}
                </h2>
                <span className="rounded-lg border border-[#E7ECF3] bg-[#F7F9FF] px-2 py-0.5 text-[11px] font-semibold text-[#215DE9]">
                  {member.employeeId}
                </span>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-medium ${AVAILABILITY_BADGE_CLASS[member.availability]}`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${AVAILABILITY_DOT_CLASS[member.availability]}`}
                  />
                  {member.availability}
                </span>
                {member.archived && (
                  <span className="rounded-full border border-[#E7ECF3] bg-[#F7F9FF] px-2.5 py-0.5 text-[11px] font-medium text-[#64748B]">
                    Inactive / Archived
                  </span>
                )}
              </div>
              <p className="mt-0.5 text-xs text-[#64748B]">
                {member.role} · {member.department}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close member profile"
            className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-[#E7ECF3] text-[#64748B] hover:bg-[#F7F9FF] hover:text-[#18213B]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 space-y-5 overflow-y-auto px-5 py-4 sm:px-6 sm:py-5">
          {/* Personal Information */}
          <section className="rounded-2xl border border-[#E7ECF3] bg-[#FAFBFD] p-4">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-[#64748B]">
              Personal Information
            </h3>
            <div className="mt-3 grid grid-cols-1 gap-3 text-xs sm:grid-cols-2 lg:grid-cols-3">
              <div className="flex items-start gap-2">
                <Mail className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#215DE9]" />
                <div className="min-w-0">
                  <p className="text-[11px] text-[#64748B]">Email Address</p>
                  <p className="truncate font-medium text-[#18213B]">
                    {member.email}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <Phone className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#215DE9]" />
                <div>
                  <p className="text-[11px] text-[#64748B]">Contact Number</p>
                  <p className="font-medium text-[#18213B]">{member.phone}</p>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <Calendar className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#215DE9]" />
                <div>
                  <p className="text-[11px] text-[#64748B]">Joining Date</p>
                  <p className="font-medium text-[#18213B]">
                    {formatDisplayDate(member.joiningDate)}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <Briefcase className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#215DE9]" />
                <div>
                  <p className="text-[11px] text-[#64748B]">Primary Role</p>
                  <p className="font-medium text-[#18213B]">{member.role}</p>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <Building2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#215DE9]" />
                <div>
                  <p className="text-[11px] text-[#64748B]">Department</p>
                  <p className="font-medium text-[#18213B]">
                    {member.department}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#215DE9]" />
                <div>
                  <p className="text-[11px] text-[#64748B]">Employee ID</p>
                  <p className="font-medium text-[#18213B]">
                    {member.employeeId}
                  </p>
                </div>
              </div>
            </div>
            {member.description && (
              <p className="mt-3 border-t border-[#E7ECF3] pt-3 text-xs leading-relaxed text-[#64748B]">
                {member.description}
              </p>
            )}
          </section>

          {/* Work Overview (Task & Assignment Statistics) */}
          <section>
            <h3 className="text-xs font-semibold uppercase tracking-wide text-[#64748B]">
              Work Overview
            </h3>
            <div className="mt-2.5 grid grid-cols-2 gap-3 sm:grid-cols-5">
              <div className="rounded-xl border border-[#E7ECF3] bg-white p-3">
                <p className="text-[11px] text-[#64748B]">Assigned Projects</p>
                <p className="mt-1 text-lg font-semibold text-[#18213B]">
                  {memberAssignments.length}
                </p>
              </div>
              <div className="rounded-xl border border-[#E7ECF3] bg-white p-3">
                <p className="text-[11px] text-[#64748B]">Total Tasks</p>
                <p className="mt-1 text-lg font-semibold text-[#18213B]">
                  {taskStats.total}
                </p>
              </div>
              <div className="rounded-xl border border-[#E7ECF3] bg-white p-3">
                <p className="text-[11px] text-[#64748B]">Pending</p>
                <p className="mt-1 text-lg font-semibold text-[#64748B]">
                  {taskStats.pending}
                </p>
              </div>
              <div className="rounded-xl border border-[#E7ECF3] bg-white p-3">
                <p className="text-[11px] text-[#64748B]">In Progress</p>
                <p className="mt-1 text-lg font-semibold text-[#215DE9]">
                  {taskStats.inProgress}
                </p>
              </div>
              <div className="rounded-xl border border-[#E7ECF3] bg-white p-3">
                <p className="text-[11px] text-[#64748B]">Completed</p>
                <p className="mt-1 text-lg font-semibold text-emerald-700">
                  {taskStats.completed}
                </p>
              </div>
            </div>
          </section>

          {/* Assigned Projects */}
          <section>
            <div className="flex items-center justify-between gap-2">
              <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-[#64748B]">
                <FolderKanban className="h-3.5 w-3.5 text-[#215DE9]" />
                <span>Assigned Projects ({memberAssignments.length})</span>
              </h3>
            </div>

            {memberAssignments.length === 0 ? (
              <div className="mt-2.5 rounded-xl border border-dashed border-[#E7ECF3] bg-[#F7F9FF] px-4 py-5 text-center text-xs text-[#64748B]">
                Not assigned to any projects yet. Assign this member from any Project Details → Team tab.
              </div>
            ) : (
              <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {memberAssignments.map(({ assignment, project, taskCount }) => (
                  <div
                    key={assignment.id}
                    className="rounded-xl border border-[#E7ECF3] bg-white p-3.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      {onOpenProjectDetails ? (
                        <button
                          type="button"
                          onClick={() => {
                            onClose()
                            onOpenProjectDetails(project.id)
                          }}
                          className="cursor-pointer text-left text-xs font-semibold text-[#18213B] hover:text-[#215DE9]"
                        >
                          {project.name}
                        </button>
                      ) : (
                        <p className="text-xs font-semibold text-[#18213B]">
                          {project.name}
                        </p>
                      )}
                      <span
                        className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-medium ${STATUS_BADGE_CLASS[project.status]}`}
                      >
                        {project.status}
                      </span>
                    </div>

                    <p className="mt-1 flex items-center gap-1 text-[11px] text-[#64748B]">
                      <MapPin className="h-3 w-3 shrink-0" />
                      <span className="truncate">{project.location}</span>
                    </p>

                    <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-[#E7ECF3] pt-2 text-[11px]">
                      <span className="font-medium text-[#215DE9]">
                        Role: {assignment.projectRole}
                      </span>
                      <span className="text-[#64748B]">
                        {taskCount} task{taskCount === 1 ? '' : 's'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Recent Activities */}
          <section>
            <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-[#64748B]">
              <Activity className="h-3.5 w-3.5 text-[#215DE9]" />
              <span>Recent Activities</span>
            </h3>

            {recentActivities.length === 0 ? (
              <div className="mt-2.5 rounded-xl border border-[#E7ECF3] bg-[#F7F9FF] px-4 py-5 text-center text-xs text-[#64748B]">
                No recent task or assignment activities logged yet.
              </div>
            ) : (
              <div className="mt-2.5 space-y-2">
                {recentActivities.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-start gap-2.5 rounded-xl border border-[#E7ECF3] bg-white px-3.5 py-2.5 text-xs"
                  >
                    <span
                      className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg ${
                        item.category === 'task'
                          ? 'bg-[#63D2A1]/20 text-emerald-800'
                          : 'bg-[#F0F4FF] text-[#215DE9]'
                      }`}
                    >
                      {item.category === 'task' ? (
                        <ClipboardList className="h-3.5 w-3.5" />
                      ) : (
                        <FolderKanban className="h-3.5 w-3.5" />
                      )}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="font-semibold text-[#18213B]">
                          {item.title}
                        </p>
                        <span className="text-[11px] text-[#64748B]">
                          {item.timestamp}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[11px] text-[#64748B]">
                        {item.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Footer Actions */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-[#E7ECF3] bg-[#F7F9FF] px-5 py-3.5 sm:px-6">
          <button
            type="button"
            onClick={() => onRequestArchiveToggle(member)}
            className="bw-btn-secondary inline-flex cursor-pointer items-center gap-1.5 px-3.5 py-2 text-xs font-medium"
          >
            {member.archived ? (
              <>
                <ArchiveRestore className="h-3.5 w-3.5 text-[#215DE9]" />
                <span>Reactivate Member</span>
              </>
            ) : (
              <>
                <Archive className="h-3.5 w-3.5 text-[#64748B]" />
                <span>Deactivate Member</span>
              </>
            )}
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="bw-btn-secondary cursor-pointer px-4 py-2 text-xs font-medium"
            >
              Close
            </button>
            <button
              type="button"
              onClick={() => {
                onClose()
                onEdit(member)
              }}
              className="bw-btn-primary inline-flex cursor-pointer items-center gap-1.5 px-4 py-2 text-xs font-medium"
            >
              <Pencil className="h-3.5 w-3.5" />
              <span>Edit Profile</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
