import {
  Briefcase,
  FolderKanban,
  LayoutGrid,
  Plus,
  RotateCcw,
  Search,
  Table2,
  UserCheck,
  Users,
  X,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { TeamGridCard } from '../components/team/TeamGridCard'
import { TeamInvolvementOverview } from '../components/team/TeamInvolvementOverview'
import {
  TeamMemberConfirmModal,
  type TeamMemberActionType,
} from '../components/team/TeamMemberConfirmModal'
import { TeamMemberDetailsModal } from '../components/team/TeamMemberDetailsModal'
import { TeamMemberFormModal } from '../components/team/TeamMemberFormModal'
import { TeamTable } from '../components/team/TeamTable'
import {
  ALL_AVAILABILITY_STATUSES,
  ALL_DEPARTMENTS,
  ALL_TEAM_ROLES,
  calculateTeamKpiSummary,
} from '../components/team/teamStatusStyles'
import type { Project } from '../types/project'
import type { Task } from '../types/task'
import type {
  AvailabilityStatus,
  Department,
  ProjectTeamAssignment,
  TeamActivityRecord,
  TeamMember,
  TeamMemberFormValues,
} from '../types/team'

type TeamViewMode = 'grid' | 'table'
type TeamSortOption =
  | 'name-asc'
  | 'name-desc'
  | 'role-asc'
  | 'role-desc'
  | 'projects-desc'

interface TeamPageProps {
  members: TeamMember[]
  projects: Project[]
  assignments: ProjectTeamAssignment[]
  tasks: Task[]
  teamActivities: TeamActivityRecord[]
  globalSearchQuery: string
  onOpenProjectDetails: (projectId: string) => void
  onCreateMember: (values: TeamMemberFormValues) => TeamMember
  onEditMember: (memberId: string, values: TeamMemberFormValues) => void
  onToggleArchiveMember: (memberId: string) => void
  onDeleteMember: (memberId: string) => boolean
}

export function TeamPage({
  members,
  projects,
  assignments,
  tasks,
  teamActivities,
  globalSearchQuery,
  onOpenProjectDetails,
  onCreateMember,
  onEditMember,
  onToggleArchiveMember,
  onDeleteMember,
}: TeamPageProps) {
  const [viewMode, setViewMode] = useState<TeamViewMode>('grid')
  const [localSearch, setLocalSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState<string>('All')
  const [departmentFilter, setDepartmentFilter] = useState<'All' | Department>(
    'All',
  )
  const [availabilityFilter, setAvailabilityFilter] = useState<
    'All' | AvailabilityStatus
  >('All')
  const [projectFilter, setProjectFilter] = useState<string>('All')
  const [sortBy, setSortBy] = useState<TeamSortOption>('name-asc')
  const [showArchived, setShowArchived] = useState(false)

  const [formState, setFormState] = useState<{
    isOpen: boolean
    mode: 'create' | 'edit'
    target: TeamMember | null
  }>({
    isOpen: false,
    mode: 'create',
    target: null,
  })
  const [selectedMemberId, setSelectedMemberId] = useState<string | null>(null)
  const [confirmState, setConfirmState] = useState<{
    member: TeamMember | null
    action: TeamMemberActionType | null
  }>({ member: null, action: null })

  const kpis = useMemo(
    () => calculateTeamKpiSummary(members, assignments),
    [members, assignments],
  )

  const projectCountsByMember = useMemo(() => {
    const counts = new Map<string, number>()
    for (const assignment of assignments) {
      counts.set(
        assignment.memberId,
        (counts.get(assignment.memberId) ?? 0) + 1,
      )
    }
    return counts
  }, [assignments])

  const taskCountsByMember = useMemo(() => {
    const counts = new Map<string, number>()
    for (const task of tasks) {
      counts.set(task.assigneeId, (counts.get(task.assigneeId) ?? 0) + 1)
    }
    return counts
  }, [tasks])

  const projectIdsByMember = useMemo(() => {
    const map = new Map<string, Set<string>>()
    for (const assignment of assignments) {
      let set = map.get(assignment.memberId)
      if (!set) {
        set = new Set<string>()
        map.set(assignment.memberId, set)
      }
      set.add(assignment.projectId)
    }
    return map
  }, [assignments])

  const combinedSearch = (localSearch || globalSearchQuery).trim().toLowerCase()

  const filteredMembers = useMemo(() => {
    const list = members.filter((member) => {
      if (!showArchived && member.archived) return false
      if (roleFilter !== 'All' && member.role !== roleFilter) return false
      if (departmentFilter !== 'All' && member.department !== departmentFilter) {
        return false
      }
      if (
        availabilityFilter !== 'All' &&
        member.availability !== availabilityFilter
      ) {
        return false
      }
      if (projectFilter !== 'All') {
        const assignedSet = projectIdsByMember.get(member.id)
        if (!assignedSet || !assignedSet.has(projectFilter)) return false
      }
      if (combinedSearch) {
        const matches =
          member.name.toLowerCase().includes(combinedSearch) ||
          member.employeeId.toLowerCase().includes(combinedSearch) ||
          member.role.toLowerCase().includes(combinedSearch) ||
          member.department.toLowerCase().includes(combinedSearch) ||
          member.email.toLowerCase().includes(combinedSearch)
        if (!matches) return false
      }
      return true
    })

    return [...list].sort((a, b) => {
      switch (sortBy) {
        case 'name-desc':
          return b.name.localeCompare(a.name)
        case 'role-asc':
          return a.role.localeCompare(b.role) || a.name.localeCompare(b.name)
        case 'role-desc':
          return b.role.localeCompare(a.role) || a.name.localeCompare(b.name)
        case 'projects-desc':
          return (
            (projectCountsByMember.get(b.id) ?? 0) -
              (projectCountsByMember.get(a.id) ?? 0) ||
            a.name.localeCompare(b.name)
          )
        case 'name-asc':
        default:
          return a.name.localeCompare(b.name)
      }
    })
  }, [
    members,
    showArchived,
    roleFilter,
    departmentFilter,
    availabilityFilter,
    projectFilter,
    combinedSearch,
    projectIdsByMember,
    sortBy,
    projectCountsByMember,
  ])

  const selectedMember = useMemo(
    () => members.find((item) => item.id === selectedMemberId) ?? null,
    [members, selectedMemberId],
  )

  const confirmMember = confirmState.member
  const confirmTaskCount = confirmMember
    ? (taskCountsByMember.get(confirmMember.id) ?? 0)
    : 0
  const confirmProjectCount = confirmMember
    ? (projectCountsByMember.get(confirmMember.id) ?? 0)
    : 0

  const hasActiveFilters =
    Boolean(localSearch.trim()) ||
    roleFilter !== 'All' ||
    departmentFilter !== 'All' ||
    availabilityFilter !== 'All' ||
    projectFilter !== 'All' ||
    showArchived ||
    sortBy !== 'name-asc'

  const handleClearFilters = () => {
    setLocalSearch('')
    setRoleFilter('All')
    setDepartmentFilter('All')
    setAvailabilityFilter('All')
    setProjectFilter('All')
    setShowArchived(false)
    setSortBy('name-asc')
  }

  return (
    <div className="space-y-5">
      {/* Page Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="max-w-2xl text-xs leading-relaxed text-[#64748B] sm:text-sm">
          Manage your construction workforce, assign responsibilities and track team involvement across projects.
        </p>

        <button
          type="button"
          onClick={() =>
            setFormState({ isOpen: true, mode: 'create', target: null })
          }
          className="bw-btn-primary inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 px-4 py-2.5 text-xs font-medium sm:text-sm"
        >
          <Plus className="h-4 w-4" />
          <span>Add Team Member</span>
        </button>
      </div>

      {/* KPI Row */}
      <section className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
        <article className="surface-card bg-gradient-to-br from-white via-[#F7F9FF] to-[#EEF2FF]/70 p-4">
          <div className="flex items-start justify-between gap-2">
            <span className="text-xs font-medium text-[#64748B]">
              Total Team Members
            </span>
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[#F0F4FF] text-[#215DE9]">
              <Users className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2.5 text-2xl font-semibold tracking-tight text-[#18213B]">
            {kpis.totalMembers}
          </p>
          <p className="mt-1 text-[11px] text-[#64748B]">
            {kpis.archivedMembers > 0
              ? `${kpis.activeMembers} active · ${kpis.archivedMembers} inactive`
              : 'All workforce profiles active'}
          </p>
        </article>

        <article className="surface-card p-4">
          <div className="flex items-start justify-between gap-2">
            <span className="text-xs font-medium text-[#64748B]">
              Active Members
            </span>
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[#F0F4FF] text-[#215DE9]">
              <Briefcase className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2.5 text-2xl font-semibold tracking-tight text-[#18213B]">
            {kpis.activeMembers}
          </p>
          <p className="mt-1 text-[11px] text-[#64748B]">
            Eligible for site & task assignment
          </p>
        </article>

        <article className="surface-card p-4">
          <div className="flex items-start justify-between gap-2">
            <span className="text-xs font-medium text-[#64748B]">
              Available Members
            </span>
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[#63D2A1]/20 text-emerald-800">
              <UserCheck className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2.5 text-2xl font-semibold tracking-tight text-emerald-700">
            {kpis.availableMembers}
          </p>
          <p className="mt-1 text-[11px] text-[#64748B]">
            Ready for immediate mobilization
          </p>
        </article>

        <article className="surface-card p-4">
          <div className="flex items-start justify-between gap-2">
            <span className="text-xs font-medium text-[#64748B]">
              Members Assigned to Projects
            </span>
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[#FECE0A]/25 text-amber-900">
              <FolderKanban className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2.5 text-2xl font-semibold tracking-tight text-[#18213B]">
            {kpis.assignedMembersCount}
          </p>
          <p className="mt-1 text-[11px] text-[#64748B]">
            Across {kpis.totalAssignmentsCount} active project assignments
          </p>
        </article>
      </section>

      {/* Team Involvement Overview */}
      <TeamInvolvementOverview
        members={members}
        projects={projects}
        assignments={assignments}
        tasks={tasks}
        onOpenProjectDetails={onOpenProjectDetails}
      />

      {/* Team Directory Controls + Listing */}
      <section className="surface-card p-4 sm:p-5">
        <div className="flex flex-col gap-3 border-b border-[#E7ECF3] pb-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-base font-semibold text-[#18213B]">
              Team Directory ({filteredMembers.length})
            </h2>
            <p className="text-xs text-[#64748B]">
              Switch between grid cards and tabular roster view across roles and departments.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {kpis.archivedMembers > 0 && (
              <button
                type="button"
                onClick={() => setShowArchived((prev) => !prev)}
                className={`cursor-pointer rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors ${
                  showArchived
                    ? 'border-[#215DE9] bg-[#F0F4FF] text-[#215DE9]'
                    : 'border-[#E7ECF3] bg-white text-[#64748B] hover:bg-[#F7F9FF]'
                }`}
              >
                {showArchived
                  ? `Hide Inactive (${kpis.archivedMembers})`
                  : `Show Inactive (${kpis.archivedMembers})`}
              </button>
            )}

            <div
              className="inline-flex items-center rounded-xl border border-[#E7ECF3] bg-[#F7F9FF] p-0.5"
              role="group"
              aria-label="Team directory layout"
            >
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                aria-pressed={viewMode === 'grid'}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-[10px] px-3 py-1.5 text-xs font-medium transition-colors ${
                  viewMode === 'grid'
                    ? 'bg-white text-[#215DE9] shadow-xs'
                    : 'text-[#64748B] hover:text-[#18213B]'
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5" />
                <span>Grid View</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('table')}
                aria-pressed={viewMode === 'table'}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-[10px] px-3 py-1.5 text-xs font-medium transition-colors ${
                  viewMode === 'table'
                    ? 'bg-white text-[#215DE9] shadow-xs'
                    : 'text-[#64748B] hover:text-[#18213B]'
                }`}
              >
                <Table2 className="h-3.5 w-3.5" />
                <span>Table View</span>
              </button>
            </div>
          </div>
        </div>

        {/* Search & Combined Filters */}
        <div className="mt-4 space-y-2.5 rounded-xl border border-[#E7ECF3] bg-[#F7F9FF]/60 p-3">
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-12">
            <div className="relative sm:col-span-2 lg:col-span-4">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#64748B]" />
              <input
                type="search"
                value={localSearch}
                onChange={(e) => setLocalSearch(e.target.value)}
                placeholder="Search members..."
                aria-label="Search members"
                className="bw-input h-9 w-full pl-9 pr-8 text-xs"
              />
              {localSearch && (
                <button
                  type="button"
                  onClick={() => setLocalSearch('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer text-[#64748B] hover:text-[#18213B]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <div className="lg:col-span-2">
              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                aria-label="Filter by role"
                className="bw-input h-9 w-full px-2.5 py-1 text-xs"
              >
                <option value="All">All Roles</option>
                {ALL_TEAM_ROLES.map((role) => (
                  <option key={role} value={role}>
                    {role}
                  </option>
                ))}
              </select>
            </div>

            <div className="lg:col-span-2">
              <select
                value={departmentFilter}
                onChange={(e) =>
                  setDepartmentFilter(e.target.value as 'All' | Department)
                }
                aria-label="Filter by department"
                className="bw-input h-9 w-full px-2.5 py-1 text-xs"
              >
                <option value="All">All Departments</option>
                {ALL_DEPARTMENTS.map((dept) => (
                  <option key={dept} value={dept}>
                    {dept}
                  </option>
                ))}
              </select>
            </div>

            <div className="lg:col-span-2">
              <select
                value={availabilityFilter}
                onChange={(e) =>
                  setAvailabilityFilter(
                    e.target.value as 'All' | AvailabilityStatus,
                  )
                }
                aria-label="Filter by availability"
                className="bw-input h-9 w-full px-2.5 py-1 text-xs"
              >
                <option value="All">All Availability</option>
                {ALL_AVAILABILITY_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>

            <div className="lg:col-span-2">
              <select
                value={projectFilter}
                onChange={(e) => setProjectFilter(e.target.value)}
                aria-label="Filter by assigned project"
                className="bw-input h-9 w-full px-2.5 py-1 text-xs"
              >
                <option value="All">All Projects</option>
                {projects.map((project) => (
                  <option key={project.id} value={project.id}>
                    {project.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-col gap-2 border-t border-[#E7ECF3] pt-2.5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-2.5 text-xs">
              <span className="text-[#64748B]">
                Showing{' '}
                <strong className="font-semibold text-[#18213B]">
                  {filteredMembers.length}
                </strong>{' '}
                member{filteredMembers.length === 1 ? '' : 's'}
              </span>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as TeamSortOption)}
                aria-label="Sort team members"
                className="bw-input h-8 w-full px-2.5 py-1 text-xs sm:w-auto"
              >
                <option value="name-asc">Sort: Alphabetical (A–Z)</option>
                <option value="name-desc">Sort: Alphabetical (Z–A)</option>
                <option value="role-asc">Sort: Role (A–Z)</option>
                <option value="role-desc">Sort: Role (Z–A)</option>
                <option value="projects-desc">Sort: Most Assigned Projects</option>
              </select>
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleClearFilters}
                className="inline-flex h-8 cursor-pointer items-center gap-1 self-start rounded-xl px-2.5 text-xs font-medium text-[#215DE9] hover:bg-[#F0F4FF] sm:self-auto"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Clear Filters</span>
              </button>
            )}
          </div>
        </div>

        {/* Listing Area */}
        <div className="mt-4">
          {viewMode === 'grid' ? (
            filteredMembers.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-2xl border border-[#E7ECF3] bg-[#F7F9FF] px-4 py-12 text-center">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-[#215DE9] shadow-xs">
                  <Users className="h-5 w-5" />
                </span>
                <p className="mt-3 text-sm font-semibold text-[#18213B]">
                  No team members match your filters
                </p>
                <p className="mt-1 max-w-sm text-xs text-[#64748B]">
                  Try adjusting your search query, role, department, availability, or project assignment filters.
                </p>
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={handleClearFilters}
                    className="bw-btn-secondary mt-3 inline-flex cursor-pointer items-center gap-1.5 px-3 py-1.5 text-xs font-medium"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Clear Filters</span>
                  </button>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                {filteredMembers.map((member) => (
                  <TeamGridCard
                    key={member.id}
                    member={member}
                    assignedProjectCount={
                      projectCountsByMember.get(member.id) ?? 0
                    }
                    assignedTaskCount={taskCountsByMember.get(member.id) ?? 0}
                    onViewDetails={(target) => setSelectedMemberId(target.id)}
                    onEditMember={(target) =>
                      setFormState({
                        isOpen: true,
                        mode: 'edit',
                        target,
                      })
                    }
                    onRequestArchiveToggle={(target) =>
                      setConfirmState({
                        member: target,
                        action: target.archived ? 'restore' : 'archive',
                      })
                    }
                    onRequestDelete={(target) =>
                      setConfirmState({ member: target, action: 'delete' })
                    }
                  />
                ))}
              </div>
            )
          ) : (
            <TeamTable
              members={filteredMembers}
              projectCountsByMember={projectCountsByMember}
              taskCountsByMember={taskCountsByMember}
              hasActiveFilters={hasActiveFilters}
              onClearFilters={handleClearFilters}
              onViewDetails={(target) => setSelectedMemberId(target.id)}
              onEditMember={(target) =>
                setFormState({ isOpen: true, mode: 'edit', target })
              }
              onRequestArchiveToggle={(target) =>
                setConfirmState({
                  member: target,
                  action: target.archived ? 'restore' : 'archive',
                })
              }
              onRequestDelete={(target) =>
                setConfirmState({ member: target, action: 'delete' })
              }
            />
          )}
        </div>
      </section>

      {/* Add / Edit Team Member Modal */}
      <TeamMemberFormModal
        isOpen={formState.isOpen}
        mode={formState.mode}
        initialMember={formState.target}
        existingMembers={members}
        onClose={() =>
          setFormState({ isOpen: false, mode: 'create', target: null })
        }
        onSubmit={(values) => {
          if (formState.mode === 'edit' && formState.target) {
            onEditMember(formState.target.id, values)
          } else {
            onCreateMember(values)
          }
          setFormState({ isOpen: false, mode: 'create', target: null })
        }}
      />

      {/* Team Member Details Modal */}
      <TeamMemberDetailsModal
        member={selectedMember}
        projects={projects}
        assignments={assignments}
        tasks={tasks}
        teamActivities={teamActivities}
        onClose={() => setSelectedMemberId(null)}
        onEdit={(target) =>
          setFormState({ isOpen: true, mode: 'edit', target })
        }
        onRequestArchiveToggle={(target) =>
          setConfirmState({
            member: target,
            action: target.archived ? 'restore' : 'archive',
          })
        }
        onOpenProjectDetails={onOpenProjectDetails}
      />

      {/* Safe Deactivate / Reactivate / Delete Confirm Modal */}
      <TeamMemberConfirmModal
        member={confirmState.member}
        actionType={confirmState.action}
        assignedTaskCount={confirmTaskCount}
        assignedProjectCount={confirmProjectCount}
        onCancel={() => setConfirmState({ member: null, action: null })}
        onConfirm={(resolvedAction) => {
          if (!confirmState.member) return
          const targetId = confirmState.member.id
          if (resolvedAction === 'delete') {
            const deleted = onDeleteMember(targetId)
            if (deleted && selectedMemberId === targetId) {
              setSelectedMemberId(null)
            }
          } else {
            onToggleArchiveMember(targetId)
          }
          setConfirmState({ member: null, action: null })
        }}
      />
    </div>
  )
}
