import { Building2, Layers, Users } from 'lucide-react'
import { useMemo } from 'react'
import type { Project } from '../../types/project'
import type { Task } from '../../types/task'
import type { ProjectTeamAssignment, TeamMember } from '../../types/team'
import { STATUS_BADGE_CLASS } from '../projects/projectStatusStyles'
import { TeamAvatar } from './TeamAvatar'
import {
  ALL_AVAILABILITY_STATUSES,
  ALL_DEPARTMENTS,
  AVAILABILITY_BADGE_CLASS,
  AVAILABILITY_DOT_CLASS,
} from './teamStatusStyles'

interface TeamInvolvementOverviewProps {
  members: TeamMember[]
  projects: Project[]
  assignments: ProjectTeamAssignment[]
  tasks: Task[]
  onOpenProjectDetails?: (projectId: string) => void
}

export function TeamInvolvementOverview({
  members,
  projects,
  assignments,
  tasks,
  onOpenProjectDetails,
}: TeamInvolvementOverviewProps) {
  const activeMembers = useMemo(
    () => members.filter((member) => !member.archived),
    [members],
  )
  const memberById = useMemo(
    () => new Map(activeMembers.map((member) => [member.id, member])),
    [activeMembers],
  )

  const departmentBreakdown = useMemo(() => {
    return ALL_DEPARTMENTS.map((department) => {
      const count = activeMembers.filter(
        (member) => member.department === department,
      ).length
      return {
        department,
        count,
        percent:
          activeMembers.length > 0
            ? Math.round((count / activeMembers.length) * 100)
            : 0,
      }
    }).filter((row) => row.count > 0)
  }, [activeMembers])

  const availabilityCounts = useMemo(() => {
    return ALL_AVAILABILITY_STATUSES.map((status) => ({
      status,
      count: activeMembers.filter((member) => member.availability === status)
        .length,
    }))
  }, [activeMembers])

  const projectStaffingRows = useMemo(() => {
    return projects
      .filter((project) => !project.archived)
      .slice(0, 5)
      .map((project) => {
        const assignedMembers = assignments
          .filter((item) => item.projectId === project.id)
          .map((item) => ({
            assignment: item,
            member: memberById.get(item.memberId),
          }))
          .filter(
            (
              entry,
            ): entry is {
              assignment: ProjectTeamAssignment
              member: TeamMember
            } => Boolean(entry.member),
          )
        const openTaskCount = tasks.filter(
          (task) =>
            task.projectId === project.id && task.status !== 'Completed',
        ).length

        return {
          project,
          assignedMembers,
          openTaskCount,
        }
      })
  }, [projects, assignments, memberById, tasks])

  return (
    <section className="grid grid-cols-1 gap-4 xl:grid-cols-12">
      {/* Left: Department & Availability Distribution */}
      <article className="surface-card flex flex-col justify-between p-4 sm:p-5 xl:col-span-5">
        <div>
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-[#18213B]">
                Department & Availability Mix
              </h2>
              <p className="text-[11px] text-[#64748B]">
                Active workforce capacity across construction disciplines
              </p>
            </div>
            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#F0F4FF] text-[#215DE9]">
              <Layers className="h-4 w-4" />
            </span>
          </div>

          <div className="mt-3.5 flex flex-wrap gap-2">
            {availabilityCounts.map((item) => (
              <span
                key={item.status}
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium ${AVAILABILITY_BADGE_CLASS[item.status]}`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${AVAILABILITY_DOT_CLASS[item.status]}`}
                />
                <span>
                  {item.status}: <strong>{item.count}</strong>
                </span>
              </span>
            ))}
          </div>

          <div className="mt-4 space-y-2.5">
            {departmentBreakdown.length === 0 ? (
              <p className="rounded-xl border border-[#E7ECF3] bg-[#F7F9FF] px-3 py-4 text-center text-xs text-[#64748B]">
                No active team members in departments yet.
              </p>
            ) : (
              departmentBreakdown.map((item) => (
                <div key={item.department} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-[#18213B]">
                      {item.department}
                    </span>
                    <span className="text-[11px] text-[#64748B]">
                      {item.count} member{item.count === 1 ? '' : 's'} ({item.percent}%)
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-[#F0F4FF]">
                    <div
                      className="h-full rounded-full bg-[#215DE9]"
                      style={{ width: `${Math.max(8, item.percent)}%` }}
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </article>

      {/* Right: Project Staffing Overview */}
      <article className="surface-card p-4 sm:p-5 xl:col-span-7">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-[#18213B]">
              Project Team Involvement
            </h2>
            <p className="text-[11px] text-[#64748B]">
              Assigned personnel rosters and open task workload across active sites
            </p>
          </div>
          <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#F0F4FF] text-[#215DE9]">
            <Users className="h-4 w-4" />
          </span>
        </div>

        <div className="mt-3.5 space-y-2.5">
          {projectStaffingRows.length === 0 ? (
            <p className="rounded-xl border border-[#E7ECF3] bg-[#F7F9FF] px-3 py-6 text-center text-xs text-[#64748B]">
              No active projects found.
            </p>
          ) : (
            projectStaffingRows.map(({ project, assignedMembers, openTaskCount }) => (
              <div
                key={project.id}
                className="flex flex-col gap-2 rounded-xl border border-[#E7ECF3] bg-white px-3.5 py-2.5 transition-colors hover:bg-[#F7F9FF] sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    {onOpenProjectDetails ? (
                      <button
                        type="button"
                        onClick={() => onOpenProjectDetails(project.id)}
                        className="cursor-pointer truncate text-left text-xs font-semibold text-[#18213B] hover:text-[#215DE9]"
                      >
                        {project.name}
                      </button>
                    ) : (
                      <span className="truncate text-xs font-semibold text-[#18213B]">
                        {project.name}
                      </span>
                    )}
                    <span
                      className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-medium ${STATUS_BADGE_CLASS[project.status]}`}
                    >
                      {project.status}
                    </span>
                  </div>
                  <p className="mt-0.5 flex items-center gap-1.5 text-[11px] text-[#64748B]">
                    <Building2 className="h-3 w-3 shrink-0" />
                    <span className="truncate">{project.location}</span>
                    <span>·</span>
                    <span>
                      {openTaskCount} open task{openTaskCount === 1 ? '' : 's'}
                    </span>
                  </p>
                </div>

                <div className="flex items-center justify-between gap-3 sm:justify-end">
                  {assignedMembers.length > 0 ? (
                    <div className="flex -space-x-1.5">
                      {assignedMembers.slice(0, 4).map(({ member }) => (
                        <TeamAvatar
                          key={member.id}
                          name={member.name}
                          initials={member.initials}
                          avatarColor={member.avatarColor}
                          imageUrl={member.profileImageUrl}
                          size="xs"
                          className="ring-2 ring-white"
                        />
                      ))}
                      {assignedMembers.length > 4 && (
                        <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#F0F4FF] text-[10px] font-semibold text-[#215DE9] ring-2 ring-white">
                          +{assignedMembers.length - 4}
                        </span>
                      )}
                    </div>
                  ) : (
                    <span className="text-[11px] text-[#64748B]">
                      Unstaffed
                    </span>
                  )}
                  <span className="whitespace-nowrap rounded-lg border border-[#E7ECF3] bg-[#F7F9FF] px-2 py-1 text-[11px] font-medium text-[#18213B]">
                    {assignedMembers.length} member
                    {assignedMembers.length === 1 ? '' : 's'}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </article>
    </section>
  )
}
