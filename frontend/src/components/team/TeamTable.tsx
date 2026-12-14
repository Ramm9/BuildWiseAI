import {
  Archive,
  ArchiveRestore,
  Eye,
  MoreHorizontal,
  Pencil,
  RotateCcw,
  Trash2,
  Users,
} from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import type { TeamMember } from '../../types/team'
import {
  STICKY_ACTIONS_BASE,
  STICKY_COL1_BASE,
  STICKY_COL2_BASE,
  getStickyActionsCellClass,
  getStickyRowSurface,
} from '../shared/tableStickyStyles'
import { TeamAvatar } from './TeamAvatar'
import {
  AVAILABILITY_BADGE_CLASS,
  AVAILABILITY_DOT_CLASS,
} from './teamStatusStyles'

interface TeamTableProps {
  members: TeamMember[]
  projectCountsByMember: Map<string, number>
  taskCountsByMember: Map<string, number>
  hasActiveFilters?: boolean
  onClearFilters?: () => void
  onViewDetails: (member: TeamMember) => void
  onEditMember: (member: TeamMember) => void
  onRequestArchiveToggle: (member: TeamMember) => void
  onRequestDelete: (member: TeamMember) => void
}

export function TeamTable({
  members,
  projectCountsByMember,
  taskCountsByMember,
  hasActiveFilters = false,
  onClearFilters,
  onViewDetails,
  onEditMember,
  onRequestArchiveToggle,
  onRequestDelete,
}: TeamTableProps) {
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

  return (
    <div ref={containerRef} className="overflow-x-auto">
      <table className="w-full min-w-[1360px] border-separate border-spacing-0 text-left">
        <thead>
          <tr className="text-[11px] font-semibold uppercase tracking-wide text-[#64748B] [&>th]:border-b [&>th]:border-[#E7ECF3] [&>th]:bg-white">
            <th
              className={`${STICKY_COL1_BASE['104']} whitespace-nowrap py-2.5 pl-3 pr-2 sm:z-20`}
            >
              Employee ID
            </th>
            <th
              className={`w-[220px] min-w-[210px] max-w-[240px] whitespace-nowrap px-3 py-2.5 sm:z-20 ${STICKY_COL2_BASE['104']}`}
            >
              Team Member
            </th>
            <th className="min-w-[155px] whitespace-nowrap px-3.5 py-2.5">Role</th>
            <th className="min-w-[175px] whitespace-nowrap px-3.5 py-2.5">
              Department
            </th>
            <th className="min-w-[215px] whitespace-nowrap px-3.5 py-2.5">
              Email
            </th>
            <th className="min-w-[150px] whitespace-nowrap px-3.5 py-2.5">
              Contact Number
            </th>
            <th className="min-w-[165px] whitespace-nowrap px-4 py-2.5">
              Assigned Projects
            </th>
            <th className="min-w-[130px] whitespace-nowrap px-3.5 py-2.5">
              Availability
            </th>
            <th
              className={`${STICKY_ACTIONS_BASE} whitespace-nowrap py-2.5 pl-2 pr-3 text-right sm:z-20`}
            >
              Actions
            </th>
          </tr>
        </thead>

        <tbody className="text-xs [&>tr>td]:border-b [&>tr>td]:border-[#E7ECF3]">
          {members.length === 0 ? (
            <tr>
              <td colSpan={9} className="py-12 text-center">
                <div className="mx-auto flex max-w-sm flex-col items-center gap-2">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F0F4FF] text-[#215DE9]">
                    <Users className="h-5 w-5" />
                  </span>
                  <p className="text-sm font-semibold text-[#18213B]">
                    No team members match your filters
                  </p>
                  <p className="text-xs text-[#64748B]">
                    {hasActiveFilters
                      ? 'Adjust or reset your active search and filters to inspect the workforce.'
                      : 'Add team members to organize construction roles and project staffing.'}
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
            members.map((member, index) => {
              const isMenuOpen = openMenuId === member.id
              const openUpward = members.length >= 3 && index >= members.length - 2
              const surface = getStickyRowSurface(
                member.archived ? 'muted' : 'default',
              )
              const projectCount = projectCountsByMember.get(member.id) ?? 0
              const taskCount = taskCountsByMember.get(member.id) ?? 0

              return (
                <tr
                  key={member.id}
                  className={`group/row transition-colors duration-150 ${surface.rowBg}`}
                >
                  <td
                    className={`whitespace-nowrap py-3 pl-3 pr-2 sm:z-10 ${STICKY_COL1_BASE['104']} ${surface.stickyBg}`}
                  >
                    <button
                      type="button"
                      onClick={() => onViewDetails(member)}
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
                      onClick={() => onViewDetails(member)}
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
                          {member.archived
                            ? 'Inactive / Archived'
                            : `${taskCount} task${taskCount === 1 ? '' : 's'} assigned`}
                        </span>
                      </div>
                    </button>
                  </td>

                  <td className="min-w-[155px] whitespace-nowrap px-3.5 py-3 font-medium text-[#18213B]">
                    {member.role}
                  </td>

                  <td className="min-w-[175px] whitespace-nowrap px-3.5 py-3 text-[#64748B]">
                    {member.department}
                  </td>

                  <td className="min-w-[215px] whitespace-nowrap px-3.5 py-3 text-[#64748B]">
                    {member.email}
                  </td>

                  <td className="min-w-[150px] whitespace-nowrap px-3.5 py-3 text-[#18213B]">
                    {member.phone}
                  </td>

                  <td className="min-w-[165px] whitespace-nowrap px-4 py-3">
                    <span className="inline-flex items-center rounded-lg border border-[#E7ECF3] bg-[#F7F9FF] px-2.5 py-0.5 text-[11px] font-medium text-[#18213B]">
                      {projectCount} project{projectCount === 1 ? '' : 's'}
                    </span>
                  </td>

                  <td className="min-w-[130px] whitespace-nowrap px-3.5 py-3">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-medium ${AVAILABILITY_BADGE_CLASS[member.availability]}`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${AVAILABILITY_DOT_CLASS[member.availability]}`}
                      />
                      {member.availability}
                    </span>
                  </td>

                  <td className={getStickyActionsCellClass(surface.stickyBg, isMenuOpen)}>
                    <button
                      type="button"
                      onClick={() =>
                        setOpenMenuId((prev) =>
                          prev === member.id ? null : member.id,
                        )
                      }
                      aria-label={`Actions for ${member.name}`}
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
                            onViewDetails(member)
                          }}
                          className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium text-[#215DE9] hover:bg-[#F7F9FF]"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          <span>View Profile</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setOpenMenuId(null)
                            onEditMember(member)
                          }}
                          className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium text-[#18213B] hover:bg-[#F7F9FF]"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          <span>Edit Member</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setOpenMenuId(null)
                            onRequestArchiveToggle(member)
                          }}
                          className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium text-[#64748B] hover:bg-[#F7F9FF] hover:text-[#18213B]"
                        >
                          {member.archived ? (
                            <>
                              <ArchiveRestore className="h-3.5 w-3.5" />
                              <span>Reactivate</span>
                            </>
                          ) : (
                            <>
                              <Archive className="h-3.5 w-3.5" />
                              <span>Deactivate</span>
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setOpenMenuId(null)
                            onRequestDelete(member)
                          }}
                          className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>Delete</span>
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
