import {
  AlertTriangle,
  Camera,
  ClipboardList,
  Eye,
  MoreHorizontal,
  Pencil,
  RotateCcw,
  Trash2,
} from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import type { Project } from '../../types/project'
import type { SiteIssue, SiteProgressReport } from '../../types/siteProgress'
import type { TeamMember } from '../../types/team'
import { formatDisplayDate } from '../projects/projectStatusStyles'
import {
  STICKY_COL1_BASE,
  getStickyRowSurface,
} from '../shared/tableStickyStyles'
import { TeamAvatar } from '../team/TeamAvatar'

interface SiteReportsTableProps {
  reports: SiteProgressReport[]
  projects: Project[]
  teamMembers: TeamMember[]
  issues: SiteIssue[]
  hideProjectColumn?: boolean
  hasActiveFilters?: boolean
  onClearFilters?: () => void
  onViewDetails: (report: SiteProgressReport) => void
  onEditReport: (report: SiteProgressReport) => void
  onRequestDelete: (report: SiteProgressReport) => void
}

export function SiteReportsTable({
  reports,
  projects,
  teamMembers,
  issues,
  hideProjectColumn = false,
  hasActiveFilters = false,
  onClearFilters,
  onViewDetails,
  onEditReport,
  onRequestDelete,
}: SiteReportsTableProps) {
  const [openMenuId, setOpenMenuId] = useState<string | null>(null)
  const containerRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpenMenuId(null)
      }
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpenMenuId(null)
    }
    document.addEventListener('mousedown', handleClickOutside)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [])

  const projectMap = useMemo(
    () => new Map(projects.map((item) => [item.id, item])),
    [projects],
  )
  const memberMap = useMemo(
    () => new Map(teamMembers.map((item) => [item.id, item])),
    [teamMembers],
  )

  const openIssueSummaryByProject = useMemo(() => {
    const map = new Map<string, { openCount: number; highCount: number }>()
    for (const issue of issues) {
      if (issue.status === 'Resolved') continue
      const current = map.get(issue.projectId) ?? { openCount: 0, highCount: 0 }
      current.openCount += 1
      if (issue.severity === 'High') current.highCount += 1
      map.set(issue.projectId, current)
    }
    return map
  }, [issues])

  return (
    <div ref={containerRef} className="overflow-x-auto pb-1">
      <table
        className={`w-full ${hideProjectColumn ? 'min-w-[1005px]' : 'min-w-[1235px]'} border-separate border-spacing-0 text-left`}
      >
        <thead>
          <tr className="text-[11px] font-semibold uppercase tracking-wide text-[#64748B] [&>th]:border-b [&>th]:border-[#E7ECF3] [&>th]:bg-white">
            <th
              className={`${STICKY_COL1_BASE['100']} whitespace-nowrap py-2.5 pl-3 pr-2 sm:z-20 sm:border-r sm:border-r-[#E7ECF3] sm:shadow-[4px_0_8px_-4px_rgba(24,33,59,0.06)] lg:border-r-0 lg:shadow-none`}
            >
              Report ID
            </th>
            {!hideProjectColumn ? (
              <th className="w-[196px] min-w-[186px] max-w-[204px] whitespace-nowrap px-3 py-2.5 lg:sticky lg:left-[100px] lg:z-20 lg:border-r lg:border-r-[#E7ECF3] lg:shadow-[4px_0_8px_-4px_rgba(24,33,59,0.08)]">
                Project Name
              </th>
            ) : (
              <th className="w-[144px] min-w-[136px] max-w-[154px] whitespace-nowrap px-3 py-2.5 lg:sticky lg:left-[100px] lg:z-20 lg:border-r lg:border-r-[#E7ECF3] lg:shadow-[4px_0_8px_-4px_rgba(24,33,59,0.08)]">
                Report Date
              </th>
            )}
            {!hideProjectColumn && (
              <th className="w-[112px] min-w-[112px] whitespace-nowrap px-3 py-2.5">
                Report Date
              </th>
            )}
            <th className="w-[165px] min-w-[165px] whitespace-nowrap px-3 py-2.5">
              Submitted By
            </th>
            <th className="w-[220px] min-w-[220px] whitespace-nowrap px-3 py-2.5">
              Work Completed
            </th>
            <th className="w-[148px] min-w-[148px] whitespace-nowrap px-3 py-2.5">
              Reported Progress
            </th>
            <th className="w-[108px] min-w-[108px] whitespace-nowrap px-3 py-2.5">
              Photos
            </th>
            <th className="w-[112px] min-w-[112px] whitespace-nowrap px-3 py-2.5">
              Open Issues
            </th>
            <th className="w-[74px] min-w-[74px] whitespace-nowrap py-2.5 pl-2 pr-3 text-right">
              Actions
            </th>
          </tr>
        </thead>

        <tbody className="text-xs [&>tr>td]:border-b [&>tr>td]:border-[#E7ECF3]">
          {reports.length === 0 ? (
            <tr>
              <td
                colSpan={hideProjectColumn ? 8 : 9}
                className="py-12 text-center"
              >
                <div className="mx-auto flex max-w-sm flex-col items-center gap-2">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F0F4FF] text-[#215DE9]">
                    <ClipboardList className="h-5 w-5" />
                  </span>
                  <p className="text-sm font-semibold text-[#18213B]">
                    No daily site reports found
                  </p>
                  <p className="text-xs text-[#64748B]">
                    {hasActiveFilters
                      ? 'Adjust or reset your active filters to view daily field updates.'
                      : 'Record your first daily site report to begin logging site progress.'}
                  </p>
                  {hasActiveFilters && onClearFilters && (
                    <button
                      type="button"
                      onClick={onClearFilters}
                      className="bw-btn-secondary mt-1 inline-flex cursor-pointer items-center gap-1.5 px-3 py-1.5 text-xs font-medium"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>Clear Filters</span>
                    </button>
                  )}
                </div>
              </td>
            </tr>
          ) : (
            reports.map((report, index) => {
              const project = projectMap.get(report.projectId)
              const author = memberMap.get(report.preparedById)
              const issueSummary = openIssueSummaryByProject.get(
                report.projectId,
              ) ?? { openCount: 0, highCount: 0 }
              const isMenuOpen = openMenuId === report.id
              const openUpward = reports.length >= 3 && index >= reports.length - 2
              const surface = getStickyRowSurface('default')

              return (
                <tr
                  key={report.id}
                  className={`group/row transition-colors duration-150 ${surface.rowBg}`}
                >
                  <td
                    className={`whitespace-nowrap py-3 pl-3 pr-2 sm:z-10 sm:border-r sm:border-r-[#E7ECF3] sm:shadow-[4px_0_8px_-4px_rgba(24,33,59,0.06)] lg:border-r-0 lg:shadow-none ${STICKY_COL1_BASE['100']} ${surface.stickyBg}`}
                  >
                    <button
                      type="button"
                      onClick={() => onViewDetails(report)}
                      className="cursor-pointer font-semibold text-[#215DE9] hover:underline"
                    >
                      {report.id}
                    </button>
                  </td>

                  {!hideProjectColumn ? (
                    <td
                      className={`w-[196px] min-w-[186px] max-w-[204px] px-3 py-3 lg:sticky lg:left-[100px] lg:z-10 lg:border-r lg:border-r-[#E7ECF3] lg:shadow-[4px_0_8px_-4px_rgba(24,33,59,0.08)] ${surface.stickyBg}`}
                    >
                      <button
                        type="button"
                        onClick={() => onViewDetails(report)}
                        className="group w-full min-w-0 cursor-pointer text-left"
                      >
                        <span className="line-clamp-2 font-semibold text-[#18213B] group-hover:text-[#215DE9]">
                          {project?.name ?? report.projectId}
                        </span>
                        <span className="block truncate text-[11px] text-[#64748B]">
                          {project?.location ?? report.projectId}
                        </span>
                      </button>
                    </td>
                  ) : (
                    <td
                      className={`w-[144px] min-w-[136px] max-w-[154px] whitespace-nowrap px-3 py-3 font-medium text-[#18213B] lg:sticky lg:left-[100px] lg:z-10 lg:border-r lg:border-r-[#E7ECF3] lg:shadow-[4px_0_8px_-4px_rgba(24,33,59,0.08)] ${surface.stickyBg}`}
                    >
                      <button
                        type="button"
                        onClick={() => onViewDetails(report)}
                        className="cursor-pointer hover:text-[#215DE9]"
                      >
                        {formatDisplayDate(report.reportDate)}
                      </button>
                    </td>
                  )}

                  {!hideProjectColumn && (
                    <td className="w-[112px] min-w-[112px] whitespace-nowrap px-3 py-3 text-[#64748B]">
                      {formatDisplayDate(report.reportDate)}
                    </td>
                  )}

                  <td className="w-[165px] min-w-[165px] whitespace-nowrap px-3 py-3">
                    <div className="flex items-center gap-2">
                      {author ? (
                        <TeamAvatar
                          name={author.name}
                          initials={author.initials}
                          avatarColor={author.avatarColor}
                          imageUrl={author.profileImageUrl}
                          size="xs"
                        />
                      ) : (
                        <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#215DE9] text-[10px] font-semibold text-white">
                          BW
                        </span>
                      )}
                      <div className="min-w-0">
                        <span className="block truncate font-medium text-[#18213B]">
                          {author?.name ?? report.preparedById}
                        </span>
                        <span className="block truncate text-[10px] text-[#64748B]">
                          {author?.role ?? 'Site Team'}
                        </span>
                      </div>
                    </div>
                  </td>

                  <td className="w-[220px] min-w-[220px] max-w-[240px] px-3 py-3 text-[#64748B]">
                    <p className="line-clamp-2 text-xs leading-relaxed text-[#18213B]">
                      {report.workCompleted}
                    </p>
                  </td>

                  <td className="w-[148px] min-w-[148px] whitespace-nowrap px-3 py-3">
                    <div className="flex items-center gap-2">
                      <div className="h-2 w-16 overflow-hidden rounded-full bg-[#F0F4FF]">
                        <div
                          className="h-full rounded-full bg-[#215DE9]"
                          style={{ width: `${report.reportedProgress}%` }}
                        />
                      </div>
                      <span className="font-semibold text-[#18213B]">
                        {report.reportedProgress}%
                      </span>
                    </div>
                  </td>

                  <td className="w-[108px] min-w-[108px] whitespace-nowrap px-3 py-3">
                    <button
                      type="button"
                      onClick={() => onViewDetails(report)}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#E7ECF3] bg-[#F7F9FF] px-2.5 py-1 text-[11px] font-medium text-[#18213B] hover:border-[#AFC5FF] hover:text-[#215DE9]"
                    >
                      <Camera className="h-3 w-3 text-[#215DE9]" />
                      <span>
                        {report.photos.length} photo
                        {report.photos.length === 1 ? '' : 's'}
                      </span>
                    </button>
                  </td>

                  <td className="w-[112px] min-w-[112px] whitespace-nowrap px-3 py-3">
                    {issueSummary.openCount === 0 ? (
                      <span className="inline-flex rounded-full border border-[#63D2A1]/45 bg-[#63D2A1]/20 px-2.5 py-0.5 text-[11px] font-medium text-emerald-800">
                        None open
                      </span>
                    ) : (
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                          issueSummary.highCount > 0
                            ? 'border border-red-200 bg-red-50 text-red-700'
                            : 'border border-[#FECE0A]/55 bg-[#FECE0A]/25 text-amber-900'
                        }`}
                      >
                        <AlertTriangle className="h-3 w-3" />
                        <span>{issueSummary.openCount} open</span>
                      </span>
                    )}
                  </td>

                  <td
                    className={`relative w-[74px] min-w-[74px] whitespace-nowrap py-3 pl-2 pr-3 text-right ${
                      isMenuOpen ? 'z-30' : ''
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() =>
                        setOpenMenuId((prev) =>
                          prev === report.id ? null : report.id,
                        )
                      }
                      aria-label={`Actions for report ${report.id}`}
                      aria-expanded={isMenuOpen}
                      className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-[#64748B] transition-colors hover:bg-[#F0F4FF] hover:text-[#18213B]"
                    >
                      <MoreHorizontal className="h-4 w-4" />
                    </button>

                    {isMenuOpen && (
                      <div
                        className={`surface-card-elevated absolute right-3 z-30 w-44 rounded-[12px] p-1.5 text-left ${
                          openUpward ? 'bottom-10' : 'top-10'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => {
                            setOpenMenuId(null)
                            onViewDetails(report)
                          }}
                          className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium text-[#215DE9] hover:bg-[#F7F9FF]"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          <span>View Details</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setOpenMenuId(null)
                            onEditReport(report)
                          }}
                          className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium text-[#18213B] hover:bg-[#F7F9FF]"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          <span>Edit Report</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setOpenMenuId(null)
                            onRequestDelete(report)
                          }}
                          className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>Delete Report</span>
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
  )
}
