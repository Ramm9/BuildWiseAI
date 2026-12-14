import {
  Archive,
  ArchiveRestore,
  Briefcase,
  Building2,
  Eye,
  FolderKanban,
  Mail,
  MoreHorizontal,
  Pencil,
  Phone,
  Trash2,
} from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import type { TeamMember } from '../../types/team'
import { TeamAvatar } from './TeamAvatar'
import {
  AVAILABILITY_BADGE_CLASS,
  AVAILABILITY_DOT_CLASS,
} from './teamStatusStyles'

interface TeamGridCardProps {
  member: TeamMember
  assignedProjectCount: number
  assignedTaskCount: number
  onViewDetails: (member: TeamMember) => void
  onEditMember: (member: TeamMember) => void
  onRequestArchiveToggle: (member: TeamMember) => void
  onRequestDelete: (member: TeamMember) => void
}

export function TeamGridCard({
  member,
  assignedProjectCount,
  assignedTaskCount,
  onViewDetails,
  onEditMember,
  onRequestArchiveToggle,
  onRequestDelete,
}: TeamGridCardProps) {
  const [menuOpen, setMenuOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    if (!menuOpen) return
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false)
      }
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false)
    }
    document.addEventListener('mousedown', handleClickOutside)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [menuOpen])

  return (
    <article
      className={`surface-card flex flex-col justify-between p-4 transition-shadow hover:shadow-md ${
        member.archived ? 'bg-[#F7F9FF]' : 'bg-white'
      }`}
    >
      <div>
        {/* Card Header */}
        <div className="flex items-start justify-between gap-2">
          <button
            type="button"
            onClick={() => onViewDetails(member)}
            className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 text-left"
          >
            <TeamAvatar
              name={member.name}
              initials={member.initials}
              avatarColor={member.avatarColor}
              imageUrl={member.profileImageUrl}
              size="md"
            />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <h3 className="line-clamp-1 text-sm font-semibold text-[#18213B] hover:text-[#215DE9]">
                  {member.name}
                </h3>
                {member.archived && (
                  <span className="shrink-0 rounded-full border border-[#E7ECF3] bg-white px-2 py-0.5 text-[10px] font-medium text-[#64748B]">
                    Inactive
                  </span>
                )}
              </div>
              <p className="text-[11px] font-medium text-[#215DE9]">
                {member.employeeId}
              </p>
            </div>
          </button>

          <div ref={menuRef} className="relative shrink-0">
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label={`Actions for ${member.name}`}
              aria-expanded={menuOpen}
              className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-[#64748B] hover:bg-[#F0F4FF] hover:text-[#18213B]"
            >
              <MoreHorizontal className="h-4 w-4" />
            </button>

            {menuOpen && (
              <div className="surface-card-elevated absolute right-0 top-8 z-30 w-44 rounded-[12px] p-1.5 text-left">
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false)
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
                    setMenuOpen(false)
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
                    setMenuOpen(false)
                    onRequestArchiveToggle(member)
                  }}
                  className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium text-[#64748B] hover:bg-[#F7F9FF] hover:text-[#18213B]"
                >
                  {member.archived ? (
                    <>
                      <ArchiveRestore className="h-3.5 w-3.5" />
                      <span>Reactivate Member</span>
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
                    setMenuOpen(false)
                    onRequestDelete(member)
                  }}
                  className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Delete</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Role & Department */}
        <div className="mt-3 space-y-1.5 border-t border-[#E7ECF3] pt-3 text-xs">
          <div className="flex items-center gap-2 text-[#18213B]">
            <Briefcase className="h-3.5 w-3.5 shrink-0 text-[#64748B]" />
            <span className="truncate font-medium">{member.role}</span>
          </div>
          <div className="flex items-center gap-2 text-[#64748B]">
            <Building2 className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">{member.department}</span>
          </div>
          <div className="flex items-center gap-2 text-[#64748B]">
            <Mail className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate" title={member.email}>
              {member.email}
            </span>
          </div>
          <div className="flex items-center gap-2 text-[#64748B]">
            <Phone className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">{member.phone}</span>
          </div>
        </div>
      </div>

      {/* Footer Status & Assignment Count */}
      <div className="mt-3.5 flex items-center justify-between gap-2 border-t border-[#E7ECF3] pt-3">
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-medium ${AVAILABILITY_BADGE_CLASS[member.availability]}`}
        >
          <span
            className={`h-1.5 w-1.5 rounded-full ${AVAILABILITY_DOT_CLASS[member.availability]}`}
          />
          {member.availability}
        </span>

        <button
          type="button"
          onClick={() => onViewDetails(member)}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#F7F9FF] px-2.5 py-1 text-[11px] font-medium text-[#18213B] hover:bg-[#F0F4FF] hover:text-[#215DE9]"
        >
          <FolderKanban className="h-3 w-3 text-[#215DE9]" />
          <span>
            {assignedProjectCount} project{assignedProjectCount === 1 ? '' : 's'} ·{' '}
            {assignedTaskCount} task{assignedTaskCount === 1 ? '' : 's'}
          </span>
        </button>
      </div>
    </article>
  )
}
