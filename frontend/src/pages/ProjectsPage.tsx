import {
  Archive,
  ArchiveRestore,
  Building2,
  CheckCircle2,
  Clock,
  Eye,
  FolderKanban,
  MoreHorizontal,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  X,
} from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import {
  ProjectActionConfirmModal,
  type ConfirmActionType,
} from '../components/projects/ProjectActionConfirmModal'
import { ProjectFormModal } from '../components/projects/ProjectFormModal'
import {
  ALL_PROJECT_STATUSES,
  PROGRESS_BAR_CLASS,
  STATUS_BADGE_CLASS,
  formatDisplayDate,
  formatInrCompact,
} from '../components/projects/projectStatusStyles'
import {
  STICKY_ACTIONS_BASE,
  STICKY_COL1_BASE,
  STICKY_COL2_BASE,
  getStickyActionsCellClass,
  getStickyRowSurface,
} from '../components/shared/tableStickyStyles'
import type {
  Project,
  ProjectFormValues,
  ProjectStatus,
} from '../types/project'

type ProjectSortOption =
  | 'start-desc'
  | 'start-asc'
  | 'name-asc'
  | 'name-desc'

interface ProjectsPageProps {
  projects: Project[]
  globalSearchQuery: string
  onViewProjectDetails: (projectId: string) => void
  onCreateProject: (values: ProjectFormValues) => Project
  onEditProject: (projectId: string, values: ProjectFormValues) => void
  onToggleArchiveProject: (projectId: string) => void
  onDeleteProject: (projectId: string) => void
}

export function ProjectsPage({
  projects,
  globalSearchQuery,
  onViewProjectDetails,
  onCreateProject,
  onEditProject,
  onToggleArchiveProject,
  onDeleteProject,
}: ProjectsPageProps) {
  const [localSearch, setLocalSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<'All' | ProjectStatus>('All')
  const [locationFilter, setLocationFilter] = useState<string>('All')
  const [managerFilter, setManagerFilter] = useState<string>('All')
  const [sortBy, setSortBy] = useState<ProjectSortOption>('start-desc')
  const [showArchived, setShowArchived] = useState(false)

  const [openMenuProjectId, setOpenMenuProjectId] = useState<string | null>(
    null,
  )
  const [formState, setFormState] = useState<{
    isOpen: boolean
    mode: 'create' | 'edit'
    target: Project | null
  }>({
    isOpen: false,
    mode: 'create',
    target: null,
  })
  const [confirmState, setConfirmState] = useState<{
    project: Project | null
    action: ConfirmActionType | null
  }>({
    project: null,
    action: null,
  })
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null)

  const tableContainerRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    if (!openMenuProjectId) return
    const handleClickOutside = (event: MouseEvent) => {
      if (
        tableContainerRef.current &&
        event.target instanceof Node &&
        !tableContainerRef.current.contains(event.target)
      ) {
        setOpenMenuProjectId(null)
      }
    }
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpenMenuProjectId(null)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    document.addEventListener('keydown', handleEscape)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('keydown', handleEscape)
    }
  }, [openMenuProjectId])

  const stats = useMemo(() => {
    const visible = projects.filter((p) => !p.archived)
    const archivedCount = projects.length - visible.length
    const activeCount = visible.filter(
      (p) =>
        p.status === 'Active' ||
        p.status === 'On Track' ||
        p.status === 'At Risk' ||
        p.status === 'Planning',
    ).length
    const completedCount = visible.filter(
      (p) => p.status === 'Completed',
    ).length
    const delayedCount = visible.filter((p) => p.status === 'Delayed').length

    return {
      total: visible.length,
      active: activeCount,
      completed: completedCount,
      delayed: delayedCount,
      archivedCount,
    }
  }, [projects])

  const locationOptions = useMemo(() => {
    const unique = Array.from(new Set(projects.map((p) => p.location)))
    return unique.sort((a, b) => a.localeCompare(b))
  }, [projects])

  const managerOptions = useMemo(() => {
    const unique = Array.from(new Set(projects.map((p) => p.manager)))
    return unique.sort((a, b) => a.localeCompare(b))
  }, [projects])

  const combinedSearch = (localSearch || globalSearchQuery).trim().toLowerCase()

  const filteredProjects = useMemo(() => {
    const list = projects.filter((project) => {
      if (!showArchived && project.archived) return false
      if (statusFilter !== 'All' && project.status !== statusFilter) {
        return false
      }
      if (locationFilter !== 'All' && project.location !== locationFilter) {
        return false
      }
      if (managerFilter !== 'All' && project.manager !== managerFilter) {
        return false
      }
      if (combinedSearch) {
        const matchesQuery =
          project.name.toLowerCase().includes(combinedSearch) ||
          project.id.toLowerCase().includes(combinedSearch) ||
          project.location.toLowerCase().includes(combinedSearch) ||
          project.manager.toLowerCase().includes(combinedSearch)
        if (!matchesQuery) return false
      }
      return true
    })

    return [...list].sort((a, b) => {
      switch (sortBy) {
        case 'name-asc':
          return a.name.localeCompare(b.name)
        case 'name-desc':
          return b.name.localeCompare(a.name)
        case 'start-asc':
          return a.startDate.localeCompare(b.startDate)
        case 'start-desc':
        default:
          return b.startDate.localeCompare(a.startDate)
      }
    })
  }, [
    projects,
    showArchived,
    statusFilter,
    locationFilter,
    managerFilter,
    combinedSearch,
    sortBy,
  ])

  const hasActiveFilters =
    Boolean(localSearch.trim()) ||
    statusFilter !== 'All' ||
    locationFilter !== 'All' ||
    managerFilter !== 'All' ||
    showArchived ||
    sortBy !== 'start-desc'

  const handleClearFilters = () => {
    setLocalSearch('')
    setStatusFilter('All')
    setLocationFilter('All')
    setManagerFilter('All')
    setSortBy('start-desc')
    setShowArchived(false)
  }

  const handleFormSubmit = (values: ProjectFormValues) => {
    if (formState.mode === 'create') {
      const created = onCreateProject(values)
      setFeedbackMessage(
        `Project "${created.name}" (${created.id}) created successfully.`,
      )
    } else if (formState.target) {
      onEditProject(formState.target.id, values)
      setFeedbackMessage(
        `Updated project details for "${values.name}" (${formState.target.id}).`,
      )
    }
    setFormState({ isOpen: false, mode: 'create', target: null })
  }

  const handleConfirmAction = () => {
    if (!confirmState.project || !confirmState.action) return
    const target = confirmState.project
    if (confirmState.action === 'delete') {
      onDeleteProject(target.id)
      setFeedbackMessage(`Deleted project "${target.name}" (${target.id}).`)
    } else {
      onToggleArchiveProject(target.id)
      setFeedbackMessage(
        confirmState.action === 'archive'
          ? `Archived project "${target.name}" (${target.id}).`
          : `Restored project "${target.name}" (${target.id}) to active view.`,
      )
    }
    setConfirmState({ project: null, action: null })
  }

  return (
    <div className="space-y-4">
      {/* Page Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-[#18213B] sm:text-2xl">
            Projects
          </h2>
          <p className="mt-0.5 text-xs text-[#64748B] sm:text-sm">
            Manage, monitor and organize all your construction projects in one place.
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            setFormState({ isOpen: true, mode: 'create', target: null })
          }
          className="bw-btn-primary inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold sm:text-sm"
        >
          <Plus className="h-4 w-4" />
          <span>Create New Project</span>
        </button>
      </div>

      {/* Feedback Banner */}
      {feedbackMessage && (
        <div
          role="status"
          className="flex items-center justify-between gap-3 rounded-[14px] border border-[#63D2A1]/50 bg-[#63D2A1]/15 px-4 py-2.5 text-xs font-medium text-emerald-900"
        >
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" />
            <span>{feedbackMessage}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedbackMessage(null)}
            aria-label="Dismiss notification"
            className="cursor-pointer rounded-md p-1 text-emerald-800 hover:bg-emerald-900/10"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Statistics Cards Row */}
      <section
        aria-label="Project portfolio summary"
        className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4"
      >
        <div
          className="surface-card p-4"
          style={{
            background:
              'linear-gradient(135deg, rgba(240,244,255,0.95) 0%, rgba(255,255,255,0.95) 60%, rgba(235,232,255,0.75) 100%)',
          }}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#64748B]">
              Total Projects
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-white text-[#215DE9] shadow-xs">
              <FolderKanban className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2.5 text-2xl font-semibold tracking-tight text-[#18213B]">
            {String(stats.total).padStart(2, '0')}
          </p>
          <p className="mt-1 text-[11px] text-[#64748B]">
            {stats.archivedCount > 0
              ? `${stats.archivedCount} archived in vault`
              : 'Across residential, commercial & infra'}
          </p>
        </div>

        <div className="surface-card p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#64748B]">
              Active Projects
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#F0F4FF] text-[#215DE9]">
              <Building2 className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2.5 text-2xl font-semibold tracking-tight text-[#18213B]">
            {String(stats.active).padStart(2, '0')}
          </p>
          <p className="mt-1 text-[11px] text-[#64748B]">
            Includes planning, active & on-track sites
          </p>
        </div>

        <div className="surface-card p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#64748B]">
              Completed Projects
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#63D2A1]/20 text-emerald-700">
              <CheckCircle2 className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2.5 text-2xl font-semibold tracking-tight text-[#18213B]">
            {String(stats.completed).padStart(2, '0')}
          </p>
          <p className="mt-1 text-[11px] text-[#64748B]">
            Signed off and handed over to clients
          </p>
        </div>

        <div className="surface-card p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#64748B]">
              Delayed Projects
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-red-50 text-red-600">
              <Clock className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2.5 text-2xl font-semibold tracking-tight text-[#18213B]">
            {String(stats.delayed).padStart(2, '0')}
          </p>
          <p className="mt-1 text-[11px] text-[#64748B]">
            Require schedule recovery attention
          </p>
        </div>
      </section>

      {/* Search & Filter Toolbar */}
      <section
        aria-label="Project filters"
        className="surface-card p-3.5 sm:p-4"
      >
        <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 xl:grid-cols-12">
          {/* Search input */}
          <div className="relative xl:col-span-4">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#64748B]" />
            <input
              type="search"
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
              placeholder="Search by project name or ID..."
              aria-label="Search projects by name or ID"
              className="bw-input py-2 pl-9 pr-3 text-xs"
            />
          </div>

          {/* Status Filter */}
          <div className="xl:col-span-2">
            <select
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as 'All' | ProjectStatus)
              }
              aria-label="Filter by project status"
              className="bw-input px-3 py-2 text-xs"
            >
              <option value="All">All Statuses</option>
              {ALL_PROJECT_STATUSES.map((statusOption) => (
                <option key={statusOption} value={statusOption}>
                  {statusOption}
                </option>
              ))}
            </select>
          </div>

          {/* Location Filter */}
          <div className="xl:col-span-2">
            <select
              value={locationFilter}
              onChange={(e) => setLocationFilter(e.target.value)}
              aria-label="Filter by location"
              className="bw-input px-3 py-2 text-xs"
            >
              <option value="All">All Locations</option>
              {locationOptions.map((loc) => (
                <option key={loc} value={loc}>
                  {loc}
                </option>
              ))}
            </select>
          </div>

          {/* Manager Filter */}
          <div className="xl:col-span-2">
            <select
              value={managerFilter}
              onChange={(e) => setManagerFilter(e.target.value)}
              aria-label="Filter by project manager"
              className="bw-input px-3 py-2 text-xs"
            >
              <option value="All">All Managers</option>
              {managerOptions.map((mgr) => (
                <option key={mgr} value={mgr}>
                  {mgr}
                </option>
              ))}
            </select>
          </div>

          {/* Sort Filter */}
          <div className="xl:col-span-2">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as ProjectSortOption)}
              aria-label="Sort projects"
              className="bw-input px-3 py-2 text-xs"
            >
              <option value="start-desc">Sort: Start Date (Newest)</option>
              <option value="start-asc">Sort: Start Date (Oldest)</option>
              <option value="name-asc">Sort: Name (A–Z)</option>
              <option value="name-desc">Sort: Name (Z–A)</option>
            </select>
          </div>
        </div>

        {/* Secondary filter bar */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#E7ECF3] pt-2.5 text-xs">
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-[#64748B]">
              Showing{' '}
              <strong className="font-semibold text-[#18213B]">
                {filteredProjects.length}
              </strong>{' '}
              project{filteredProjects.length === 1 ? '' : 's'}
            </span>
            {stats.archivedCount > 0 && (
              <label className="inline-flex cursor-pointer items-center gap-1.5 text-[#64748B] hover:text-[#18213B]">
                <input
                  type="checkbox"
                  checked={showArchived}
                  onChange={(e) => setShowArchived(e.target.checked)}
                  className="h-3.5 w-3.5 rounded border-[#E7ECF3] accent-[#215DE9]"
                />
                <span>Include archived ({stats.archivedCount})</span>
              </label>
            )}
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleClearFilters}
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium text-[#215DE9] transition-colors hover:bg-[#F0F4FF]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Clear Filters</span>
            </button>
          )}
        </div>
      </section>

      {/* Projects 10-Column Responsive Table */}
      <section aria-label="Projects directory" className="surface-card p-4 sm:p-5">
        <div ref={tableContainerRef} className="overflow-x-auto">
          <table className="w-full min-w-[1040px] border-separate border-spacing-0 text-left">
            <thead>
              <tr className="text-[11px] font-semibold uppercase tracking-wide text-[#64748B] [&>th]:border-b [&>th]:border-[#E7ECF3] [&>th]:bg-white">
                <th className={`${STICKY_COL1_BASE['104']} py-2.5 pl-3 pr-2 sm:z-20`}>
                  Project ID
                </th>
                <th
                  className={`w-[230px] min-w-[220px] max-w-[240px] px-3 py-2.5 sm:z-20 ${STICKY_COL2_BASE['104']}`}
                >
                  Project Name
                </th>
                <th className="px-3 py-2.5">Location</th>
                <th className="px-3 py-2.5">Project Manager</th>
                <th className="px-3 py-2.5">Start Date</th>
                <th className="px-3 py-2.5">Expected Completion</th>
                <th className="px-3 py-2.5">Budget</th>
                <th className="px-3 py-2.5">Progress</th>
                <th className="px-3 py-2.5">Status</th>
                <th className={`${STICKY_ACTIONS_BASE} py-2.5 pl-2 pr-3 text-right sm:z-20`}>
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="text-xs [&>tr>td]:border-b [&>tr>td]:border-[#E7ECF3]">
              {filteredProjects.length === 0 ? (
                <tr>
                  <td colSpan={10} className="py-12 text-center">
                    <div className="mx-auto flex max-w-md flex-col items-center">
                      <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#F0F4FF] text-[#215DE9]">
                        <FolderKanban className="h-5 w-5" />
                      </span>
                      <p className="mt-3 text-sm font-semibold text-[#18213B]">
                        No construction projects match your filters
                      </p>
                      <p className="mt-1 text-xs text-[#64748B]">
                        Try clearing one or more active filters, or add a new project to the workspace.
                      </p>
                      <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                        {hasActiveFilters && (
                          <button
                            type="button"
                            onClick={handleClearFilters}
                            className="bw-btn-secondary cursor-pointer px-3.5 py-2 text-xs font-medium"
                          >
                            Clear Filters
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() =>
                            setFormState({
                              isOpen: true,
                              mode: 'create',
                              target: null,
                            })
                          }
                          className="bw-btn-primary inline-flex cursor-pointer items-center gap-1.5 px-3.5 py-2 text-xs font-medium"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          <span>Create New Project</span>
                        </button>
                      </div>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredProjects.map((project, index) => {
                  const isMenuOpen = openMenuProjectId === project.id
                  const openMenuUpward =
                    filteredProjects.length >= 3 &&
                    index >= filteredProjects.length - 2
                  const surface = getStickyRowSurface(
                    project.archived ? 'muted' : 'default',
                  )

                  return (
                    <tr
                      key={project.id}
                      className={`group/row transition-colors duration-150 ${surface.rowBg}`}
                    >
                      <td
                        className={`whitespace-nowrap py-3 pl-3 pr-2 sm:z-10 ${STICKY_COL1_BASE['104']} ${surface.stickyBg}`}
                      >
                        <button
                          type="button"
                          onClick={() => onViewProjectDetails(project.id)}
                          className="cursor-pointer font-semibold text-[#215DE9] hover:underline"
                        >
                          {project.id}
                        </button>
                      </td>

                      <td
                        className={`w-[230px] min-w-[220px] max-w-[240px] px-3 py-3 sm:z-10 ${STICKY_COL2_BASE['104']} ${surface.stickyBg}`}
                      >
                        <button
                          type="button"
                          onClick={() => onViewProjectDetails(project.id)}
                          className="group cursor-pointer text-left"
                        >
                          <div className="flex items-center gap-2">
                            <span className="line-clamp-2 font-semibold text-[#18213B] group-hover:text-[#215DE9]">
                              {project.name}
                            </span>
                            {project.archived && (
                              <span className="rounded-full border border-[#E7ECF3] bg-white px-2 py-0.5 text-[10px] font-medium text-[#64748B]">
                                Archived
                              </span>
                            )}
                          </div>
                          <span className="mt-0.5 block text-[11px] text-[#64748B]">
                            {project.projectType} · {project.clientName}
                          </span>
                        </button>
                      </td>

                      <td className="whitespace-nowrap px-3 py-3 text-[#64748B]">
                        {project.location}
                      </td>

                      <td className="whitespace-nowrap px-3 py-3">
                        <div className="flex items-center gap-2">
                          <span
                            className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold ${project.managerColor}`}
                          >
                            {project.managerInitials}
                          </span>
                          <span className="font-medium text-[#18213B]">
                            {project.manager}
                          </span>
                        </div>
                      </td>

                      <td className="whitespace-nowrap px-3 py-3 text-[#64748B]">
                        {formatDisplayDate(project.startDate)}
                      </td>

                      <td className="whitespace-nowrap px-3 py-3 text-[#18213B]">
                        {formatDisplayDate(project.expectedCompletionDate)}
                      </td>

                      <td className="whitespace-nowrap px-3 py-3 font-medium text-[#18213B]">
                        {formatInrCompact(project.estimatedBudget)}
                      </td>

                      <td className="whitespace-nowrap px-3 py-3">
                        <div className="flex items-center gap-2">
                          <div className="h-1.5 w-20 overflow-hidden rounded-full bg-[#F0F4FF]">
                            <div
                              className={`h-full rounded-full ${PROGRESS_BAR_CLASS[project.status]}`}
                              style={{ width: `${project.progress}%` }}
                            />
                          </div>
                          <span className="w-8 text-[11px] font-semibold text-[#18213B]">
                            {project.progress}%
                          </span>
                        </div>
                      </td>

                      <td className="whitespace-nowrap px-3 py-3">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-medium ${STATUS_BADGE_CLASS[project.status]}`}
                        >
                          {project.status}
                        </span>
                      </td>

                      <td className={getStickyActionsCellClass(surface.stickyBg, isMenuOpen)}>
                        <button
                          type="button"
                          onClick={() =>
                            setOpenMenuProjectId((prev) =>
                              prev === project.id ? null : project.id,
                            )
                          }
                          aria-label={`Actions for ${project.name}`}
                          aria-expanded={isMenuOpen}
                          className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-[#64748B] transition-colors duration-150 hover:bg-[#F0F4FF] hover:text-[#18213B]"
                        >
                          <MoreHorizontal className="h-4 w-4" />
                        </button>

                        {isMenuOpen && (
                          <div
                            className={`surface-card-elevated absolute right-3 z-30 w-44 rounded-[12px] p-1.5 text-left ${
                              openMenuUpward ? 'bottom-10' : 'top-10'
                            }`}
                          >
                            <button
                              type="button"
                              onClick={() => {
                                setOpenMenuProjectId(null)
                                onViewProjectDetails(project.id)
                              }}
                              className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium text-[#215DE9] hover:bg-[#F7F9FF]"
                            >
                              <Eye className="h-3.5 w-3.5" />
                              <span>View Details</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                setOpenMenuProjectId(null)
                                setFormState({
                                  isOpen: true,
                                  mode: 'edit',
                                  target: project,
                                })
                              }}
                              className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium text-[#18213B] hover:bg-[#F7F9FF]"
                            >
                              <Pencil className="h-3.5 w-3.5 text-[#64748B]" />
                              <span>Edit Project</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                setOpenMenuProjectId(null)
                                setConfirmState({
                                  project,
                                  action: project.archived ? 'restore' : 'archive',
                                })
                              }}
                              className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium text-amber-800 hover:bg-[#F7F9FF]"
                            >
                              {project.archived ? (
                                <ArchiveRestore className="h-3.5 w-3.5" />
                              ) : (
                                <Archive className="h-3.5 w-3.5" />
                              )}
                              <span>
                                {project.archived
                                  ? 'Restore Project'
                                  : 'Archive Project'}
                              </span>
                            </button>

                            <div className="my-1 border-t border-[#E7ECF3]" />

                            <button
                              type="button"
                              onClick={() => {
                                setOpenMenuProjectId(null)
                                setConfirmState({
                                  project,
                                  action: 'delete',
                                })
                              }}
                              className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              <span>Delete Project</span>
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Create / Edit Modal */}
      <ProjectFormModal
        isOpen={formState.isOpen}
        mode={formState.mode}
        initialProject={formState.target}
        onClose={() =>
          setFormState({ isOpen: false, mode: 'create', target: null })
        }
        onSubmit={handleFormSubmit}
      />

      {/* Archive / Restore / Delete Confirmation Modal */}
      <ProjectActionConfirmModal
        project={confirmState.project}
        actionType={confirmState.action}
        onCancel={() => setConfirmState({ project: null, action: null })}
        onConfirm={handleConfirmAction}
      />
    </div>
  )
}
