import {
  ArrowDownUp,
  ClipboardList,
  Eye,
  MoreHorizontal,
  SlidersHorizontal,
  X,
} from 'lucide-react'
import { memo, useEffect, useMemo, useRef, useState } from 'react'
import {
  ALL_PROJECT_STATUSES,
  PROGRESS_BAR_CLASS,
  STATUS_BADGE_CLASS,
} from '../projects/projectStatusStyles'
import {
  STICKY_ACTIONS_BASE,
  STICKY_COL1_BASE,
  STICKY_COL2_BASE,
  getStickyActionsCellClass,
  getStickyRowSurface,
} from '../shared/tableStickyStyles'
import type {
  DashboardRoute,
  ProjectStatus,
  RecentProject,
} from '../../types/dashboard'

interface RecentProjectsTableProps {
  projects: RecentProject[]
  searchQuery: string
  onSelectRoute: (route: DashboardRoute) => void
  onOpenProjectDetails?: (projectId: string) => void
  onUpdateStatus: (projectId: string, status: ProjectStatus) => void
}

const STATUS_OPTIONS: Array<'All' | ProjectStatus> = [
  'All',
  ...ALL_PROJECT_STATUSES,
]

export const RecentProjectsTable = memo(function RecentProjectsTable({
  projects,
  searchQuery,
  onSelectRoute,
  onOpenProjectDetails,
  onUpdateStatus,
}: RecentProjectsTableProps) {
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [statusFilter, setStatusFilter] = useState<'All' | ProjectStatus>('All')
  const [sortAsc, setSortAsc] = useState(false)
  const [selectedIds, setSelectedIds] = useState<string[]>(['#PRJ-1042'])
  const [openActionRowId, setOpenActionRowId] = useState<string | null>(null)
  const [inspectedProject, setInspectedProject] =
    useState<RecentProject | null>(null)

  const tableRef = useRef<HTMLTableElement | null>(null)

  useEffect(() => {
    if (!openActionRowId && !inspectedProject) return

    const handleClickOutside = (event: MouseEvent) => {
      if (
        openActionRowId &&
        tableRef.current &&
        event.target instanceof Node &&
        !tableRef.current.contains(event.target)
      ) {
        setOpenActionRowId(null)
      }
    }
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpenActionRowId(null)
        setInspectedProject(null)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    document.addEventListener('keydown', handleEscape)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('keydown', handleEscape)
    }
  }, [openActionRowId, inspectedProject])

  const filteredProjects = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    const list = projects.filter((project) => {
      const matchesStatus =
        statusFilter === 'All' || project.status === statusFilter
      const matchesSearch =
        !query ||
        project.id.toLowerCase().includes(query) ||
        project.name.toLowerCase().includes(query) ||
        project.location.toLowerCase().includes(query) ||
        project.manager.toLowerCase().includes(query)
      return matchesStatus && matchesSearch
    })

    return [...list].sort((a, b) =>
      sortAsc ? a.id.localeCompare(b.id) : b.id.localeCompare(a.id),
    )
  }, [projects, searchQuery, statusFilter, sortAsc])

  const toggleSelectRow = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    )
  }

  return (
    <section aria-label="Recent projects" className="surface-card p-4 sm:p-5">
      {/* Header Row */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#F0F4FF] text-[#215DE9]">
              <ClipboardList className="h-4 w-4" />
            </span>
            <h2 className="text-base font-semibold text-[#18213B]">
              Recent Projects
            </h2>
            <span className="rounded-full bg-[#215DE9] px-2.5 py-0.5 text-[11px] font-medium text-white">
              {projects.filter((p) => p.status !== 'Completed').length} active
            </span>
          </div>
          <p className="mt-1 text-xs text-[#64748B]">
            Keep track of your construction projects and their progress.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setFiltersOpen((prev) => !prev)}
            aria-expanded={filtersOpen}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-[10px] border px-3 py-1.5 text-xs font-medium transition-colors duration-150 ${
              filtersOpen || statusFilter !== 'All'
                ? 'border-[#215DE9] bg-[#F0F4FF] text-[#215DE9]'
                : 'border-[#E7ECF3] bg-white text-[#18213B] hover:bg-[#F7F9FF]'
            }`}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span>
              Filters{statusFilter !== 'All' ? ` (${statusFilter})` : ''}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onSelectRoute('/app/projects')}
            className="inline-flex cursor-pointer items-center rounded-[10px] border border-[#E7ECF3] bg-white px-3 py-1.5 text-xs font-medium text-[#18213B] transition-colors duration-150 hover:border-[#AFC5FF] hover:bg-[#F7F9FF]"
          >
            View All Projects
          </button>
        </div>
      </div>

      {/* Collapsible Filter Bar */}
      {filtersOpen && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E7ECF3] bg-[#F7F9FF] px-3 py-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-[11px] font-medium text-[#64748B]">
              Status:
            </span>
            {STATUS_OPTIONS.map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => setStatusFilter(option)}
                className={`cursor-pointer rounded-lg px-2.5 py-1 text-[11px] font-medium transition-colors duration-150 ${
                  statusFilter === option
                    ? 'bg-[#215DE9] text-white'
                    : 'bg-white text-[#64748B] hover:text-[#18213B]'
                }`}
              >
                {option}
              </button>
            ))}
          </div>
          {statusFilter !== 'All' && (
            <button
              type="button"
              onClick={() => setStatusFilter('All')}
              className="cursor-pointer text-[11px] font-medium text-[#215DE9] hover:underline"
            >
              Reset filter
            </button>
          )}
        </div>
      )}

      {/* Table */}
      <div className="mt-4 overflow-x-auto">
        <table
          ref={tableRef}
          className="w-full min-w-[720px] border-separate border-spacing-0 text-left"
        >
          <thead>
            <tr className="text-[11px] font-medium text-[#64748B] [&>th]:border-y [&>th]:border-[#E7ECF3] [&>th]:bg-[#FAFBFD]">
              <th className={`${STICKY_COL1_BASE['132']} py-2.5 pl-3 pr-2 sm:z-20`}>
                <button
                  type="button"
                  onClick={() => setSortAsc((prev) => !prev)}
                  className="inline-flex cursor-pointer items-center gap-1 font-medium text-[#64748B] hover:text-[#18213B]"
                >
                  <span>Project ID</span>
                  <ArrowDownUp className="h-3 w-3" />
                </button>
              </th>
              <th
                className={`w-[210px] min-w-[190px] max-w-[230px] px-3 py-2.5 font-medium sm:z-20 ${STICKY_COL2_BASE['132']}`}
              >
                Project Name
              </th>
              <th className="px-3 py-2.5 font-medium">Location</th>
              <th className="px-3 py-2.5 font-medium">Project Manager</th>
              <th className="px-3 py-2.5 font-medium">Progress</th>
              <th className="px-3 py-2.5 font-medium">Project Status</th>
              <th
                className={`${STICKY_ACTIONS_BASE} py-2.5 pl-2 pr-3 text-right font-medium sm:z-20`}
              >
                Action
              </th>
            </tr>
          </thead>

          <tbody className="text-xs [&>tr>td]:border-b [&>tr>td]:border-[#E7ECF3]">
            {filteredProjects.length === 0 ? (
              <tr>
                <td
                  colSpan={7}
                  className="py-8 text-center text-xs text-[#64748B]"
                >
                  No projects match the current search or filter criteria.
                </td>
              </tr>
            ) : (
              filteredProjects.map((project) => {
                const isSelected = selectedIds.includes(project.id)
                const isMenuOpen = openActionRowId === project.id
                const surface = getStickyRowSurface(isSelected ? 'muted' : 'default')

                return (
                  <tr
                    key={project.id}
                    className={`group/row transition-colors duration-150 ${surface.rowBg}`}
                  >
                    <td
                      className={`whitespace-nowrap py-3 pl-3 pr-2 sm:z-10 ${STICKY_COL1_BASE['132']} ${surface.stickyBg}`}
                    >
                      <div className="flex items-center gap-2.5">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => toggleSelectRow(project.id)}
                          aria-label={`Select ${project.name}`}
                          className="h-3.5 w-3.5 rounded border-[#E7ECF3] accent-[#215DE9]"
                        />
                        <button
                          type="button"
                          onClick={() => setInspectedProject(project)}
                          className="cursor-pointer font-medium text-[#215DE9] hover:underline"
                        >
                          {project.id}
                        </button>
                      </div>
                    </td>

                    <td
                      className={`w-[210px] min-w-[190px] max-w-[230px] px-3 py-3 font-medium text-[#18213B] sm:z-10 ${STICKY_COL2_BASE['132']} ${surface.stickyBg}`}
                    >
                      <span className="line-clamp-2">{project.name}</span>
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
                        <span className="text-[#18213B]">
                          {project.manager}
                        </span>
                      </div>
                    </td>

                    <td className="whitespace-nowrap px-3 py-3">
                      <div className="flex items-center gap-2">
                        <div className="h-1.5 w-20 overflow-hidden rounded-full bg-[#F0F4FF]">
                          <div
                            className={`h-full rounded-full ${PROGRESS_BAR_CLASS[project.status]}`}
                            style={{ width: `${project.progress}%` }}
                          />
                        </div>
                        <span className="w-8 text-[11px] font-medium text-[#18213B]">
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
                          setOpenActionRowId((prev) =>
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
                        <div className="surface-card-elevated absolute right-3 top-10 z-30 w-44 rounded-[12px] p-1.5 text-left">
                          {onOpenProjectDetails && (
                            <button
                              type="button"
                              onClick={() => {
                                onOpenProjectDetails(project.id)
                                setOpenActionRowId(null)
                              }}
                              className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium text-[#215DE9] hover:bg-[#F7F9FF]"
                            >
                              <Eye className="h-3.5 w-3.5" />
                              <span>View Details</span>
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              setInspectedProject(project)
                              setOpenActionRowId(null)
                            }}
                            className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium text-[#18213B] hover:bg-[#F7F9FF]"
                          >
                            <Eye className="h-3.5 w-3.5 text-[#64748B]" />
                            <span>Quick Summary</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              onUpdateStatus(project.id, 'On Track')
                              setOpenActionRowId(null)
                            }}
                            className="flex w-full cursor-pointer items-center rounded-lg px-2.5 py-1.5 text-xs font-medium text-emerald-700 hover:bg-[#F7F9FF]"
                          >
                            Mark On Track
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              onUpdateStatus(project.id, 'At Risk')
                              setOpenActionRowId(null)
                            }}
                            className="flex w-full cursor-pointer items-center rounded-lg px-2.5 py-1.5 text-xs font-medium text-amber-800 hover:bg-[#F7F9FF]"
                          >
                            Flag At Risk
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

      {/* Quick Project Summary Modal */}
      {inspectedProject && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#18213B]/30 p-4"
          onClick={() => setInspectedProject(null)}
          role="dialog"
          aria-modal="true"
          aria-label={`Project summary for ${inspectedProject.name}`}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="surface-card-elevated w-full max-w-md rounded-[16px] p-5"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="text-xs font-semibold text-[#215DE9]">
                  {inspectedProject.id}
                </span>
                <h3 className="mt-0.5 text-lg font-semibold text-[#18213B]">
                  {inspectedProject.name}
                </h3>
                <p className="text-xs text-[#64748B]">
                  {inspectedProject.location}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setInspectedProject(null)}
                aria-label="Close summary"
                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#E7ECF3] text-[#64748B] hover:bg-[#F7F9FF]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3 rounded-xl border border-[#E7ECF3] bg-[#F7F9FF] p-3.5 text-xs">
              <div>
                <p className="text-[#64748B]">Project Manager</p>
                <p className="mt-0.5 font-semibold text-[#18213B]">
                  {inspectedProject.manager}
                </p>
              </div>
              <div>
                <p className="text-[#64748B]">Status</p>
                <span
                  className={`mt-0.5 inline-flex rounded-full px-2 py-0.5 text-[11px] font-medium ${STATUS_BADGE_CLASS[inspectedProject.status]}`}
                >
                  {inspectedProject.status}
                </span>
              </div>
              <div>
                <p className="text-[#64748B]">Budget Utilized</p>
                <p className="mt-0.5 font-semibold text-[#18213B]">
                  {inspectedProject.budgetUsed}
                </p>
              </div>
              <div>
                <p className="text-[#64748B]">Target Handover</p>
                <p className="mt-0.5 font-semibold text-[#18213B]">
                  {inspectedProject.dueDate}
                </p>
              </div>
            </div>

            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setInspectedProject(null)}
                className="bw-btn-secondary cursor-pointer px-4 py-2 text-xs font-medium"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  const targetId = inspectedProject.id
                  setInspectedProject(null)
                  if (onOpenProjectDetails) {
                    onOpenProjectDetails(targetId)
                  } else {
                    onSelectRoute('/app/projects')
                  }
                }}
                className="bw-btn-primary cursor-pointer px-4 py-2 text-xs font-medium"
              >
                {onOpenProjectDetails ? 'View Full Details' : 'Go to Projects'}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  )
})
