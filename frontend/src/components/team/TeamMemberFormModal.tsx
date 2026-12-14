import { AlertCircle, UserPlus, X } from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'
import type {
  AvailabilityStatus,
  Department,
  TeamMember,
  TeamMemberFormValues,
  TeamRole,
} from '../../types/team'
import { getAvatarColor, getInitials } from '../projects/projectStatusStyles'
import { getTodayLocalIsoDate } from '../tasks/taskStatusStyles'
import { TeamAvatar } from './TeamAvatar'
import {
  ALL_AVAILABILITY_STATUSES,
  ALL_DEPARTMENTS,
  ALL_TEAM_ROLES,
  getNextEmployeeId,
  isValidOptionalImageUrl,
  normalizeIndianPhone,
} from './teamStatusStyles'

interface TeamMemberFormModalProps {
  isOpen: boolean
  mode: 'create' | 'edit'
  initialMember?: TeamMember | null
  existingMembers: TeamMember[]
  onClose: () => void
  onSubmit: (values: TeamMemberFormValues) => void
}

type FormErrors = Partial<Record<keyof TeamMemberFormValues, string>>

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const EMP_ID_PATTERN = /^[A-Z0-9-]{3,16}$/

function isValidIsoDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const parsed = new Date(`${value}T00:00:00Z`)
  return !Number.isNaN(parsed.getTime())
}

function getInitialValues(
  initialMember: TeamMember | null | undefined,
  existingMembers: TeamMember[],
): TeamMemberFormValues {
  if (initialMember) {
    return {
      name: initialMember.name,
      email: initialMember.email,
      phone: initialMember.phone,
      employeeId: initialMember.employeeId,
      role: initialMember.role,
      department: initialMember.department,
      joiningDate: initialMember.joiningDate,
      availability: initialMember.availability,
      profileImageUrl: initialMember.profileImageUrl ?? '',
      description: initialMember.description,
    }
  }

  return {
    name: '',
    email: '',
    phone: '',
    employeeId: getNextEmployeeId(existingMembers),
    role: 'Site Engineer',
    department: 'Engineering',
    joiningDate: getTodayLocalIsoDate(),
    availability: 'Available',
    profileImageUrl: '',
    description: '',
  }
}

function validateMemberForm(
  values: TeamMemberFormValues,
  existingMembers: TeamMember[],
  editingMemberId?: string,
): { errors: FormErrors; normalizedPhone: string | null } {
  const errors: FormErrors = {}
  const trimmedName = values.name.trim()
  const trimmedEmail = values.email.trim().toLowerCase()
  const normalizedEmpId = values.employeeId.trim().toUpperCase()
  const normalizedPhone = normalizeIndianPhone(values.phone.trim())

  if (!trimmedName) {
    errors.name = 'Full name is required.'
  } else if (trimmedName.length < 2) {
    errors.name = 'Enter at least 2 characters for the member name.'
  }

  if (!normalizedEmpId) {
    errors.employeeId = 'Employee ID is required.'
  } else if (!EMP_ID_PATTERN.test(normalizedEmpId)) {
    errors.employeeId = 'Use 3–16 letters, numbers, or hyphens (e.g. EMP-1011).'
  } else if (
    existingMembers.some(
      (item) =>
        item.id !== editingMemberId &&
        item.employeeId.trim().toUpperCase() === normalizedEmpId,
    )
  ) {
    errors.employeeId = `Employee ID "${normalizedEmpId}" is already assigned to another member.`
  }

  if (!trimmedEmail) {
    errors.email = 'Email address is required.'
  } else if (!EMAIL_PATTERN.test(trimmedEmail)) {
    errors.email = 'Enter a valid email address (e.g. name@buildwise.in).'
  } else if (
    existingMembers.some(
      (item) =>
        item.id !== editingMemberId &&
        item.email.trim().toLowerCase() === trimmedEmail,
    )
  ) {
    errors.email = 'A team member with this email address already exists.'
  }

  if (!values.phone.trim()) {
    errors.phone = 'Contact number is required.'
  } else if (!normalizedPhone) {
    errors.phone =
      'Enter a valid 10-digit Indian mobile number (e.g. +91 98450 21401).'
  }

  if (!values.role) errors.role = 'Job role is required.'
  if (!values.department) errors.department = 'Department is required.'

  if (!values.joiningDate) {
    errors.joiningDate = 'Joining date is required.'
  } else if (!isValidIsoDate(values.joiningDate)) {
    errors.joiningDate = 'Enter a valid joining date.'
  }

  if (!values.availability) {
    errors.availability = 'Availability status is required.'
  }

  if (!isValidOptionalImageUrl(values.profileImageUrl)) {
    errors.profileImageUrl =
      'Image URL must start with https://, http://, /, or data:image/.'
  }

  return { errors, normalizedPhone }
}

interface TeamMemberFormBodyProps {
  mode: 'create' | 'edit'
  initialMember?: TeamMember | null
  existingMembers: TeamMember[]
  onClose: () => void
  onSubmit: (values: TeamMemberFormValues) => void
}

function TeamMemberFormBody({
  mode,
  initialMember,
  existingMembers,
  onClose,
  onSubmit,
}: TeamMemberFormBodyProps) {
  const [values, setValues] = useState<TeamMemberFormValues>(() =>
    getInitialValues(initialMember, existingMembers),
  )
  const [errors, setErrors] = useState<FormErrors>({})

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [onClose])

  const updateField = <K extends keyof TeamMemberFormValues>(
    key: K,
    value: TeamMemberFormValues[K],
  ) => {
    setValues((prev) => ({ ...prev, [key]: value }))
    setErrors((prev) => {
      if (!prev[key]) return prev
      const next = { ...prev }
      delete next[key]
      return next
    })
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const { errors: validationErrors, normalizedPhone } = validateMemberForm(
      values,
      existingMembers,
      initialMember?.id,
    )
    if (Object.keys(validationErrors).length > 0 || !normalizedPhone) {
      setErrors(validationErrors)
      return
    }

    onSubmit({
      name: values.name.trim(),
      email: values.email.trim().toLowerCase(),
      phone: normalizedPhone,
      employeeId: values.employeeId.trim().toUpperCase(),
      role: values.role,
      department: values.department,
      joiningDate: values.joiningDate,
      availability: values.availability,
      profileImageUrl: values.profileImageUrl.trim(),
      description: values.description.trim(),
    })
  }

  const previewName = values.name.trim() || 'BuildWise Member'
  const previewInitials = getInitials(previewName)
  const previewColor =
    initialMember?.avatarColor ?? getAvatarColor(previewName)

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#18213B]/35 p-3 sm:p-5"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="team-member-form-title"
    >
      <div
        onClick={(event) => event.stopPropagation()}
        className="surface-card-elevated flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-[18px]"
      >
        <div className="flex items-start justify-between gap-3 border-b border-[#E7ECF3] bg-white px-5 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F0F4FF] text-[#215DE9]">
              <UserPlus className="h-4.5 w-4.5" />
            </span>
            <div>
              <h2
                id="team-member-form-title"
                className="text-base font-semibold text-[#18213B] sm:text-lg"
              >
                {mode === 'create' ? 'Add Team Member' : 'Edit Team Member'}
              </h2>
              <p className="text-xs text-[#64748B]">
                {mode === 'create'
                  ? 'Register a workforce member for project staffing and task assignments.'
                  : `Updating profile for ${initialMember?.employeeId ?? 'member'}.`}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close team member form"
            className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-[#E7ECF3] text-[#64748B] hover:bg-[#F7F9FF] hover:text-[#18213B]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="flex flex-1 flex-col overflow-hidden"
        >
          <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4 sm:px-6 sm:py-5">
            {/* Avatar Preview Banner */}
            <div className="flex items-center gap-3 rounded-xl border border-[#E7ECF3] bg-[#F7F9FF] px-3.5 py-2.5">
              <TeamAvatar
                name={previewName}
                initials={previewInitials}
                avatarColor={previewColor}
                imageUrl={
                  isValidOptionalImageUrl(values.profileImageUrl)
                    ? values.profileImageUrl
                    : undefined
                }
                size="md"
              />
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-semibold text-[#18213B]">
                  {values.name.trim() || 'New Team Member'}
                </p>
                <p className="truncate text-[11px] text-[#64748B]">
                  {values.role} · {values.department} ·{' '}
                  {values.employeeId.trim().toUpperCase() || 'EMP-ID'}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="tm-name"
                  className="mb-1.5 block text-xs font-medium text-[#18213B]"
                >
                  Full Name <span className="text-red-500">*</span>
                </label>
                <input
                  id="tm-name"
                  type="text"
                  value={values.name}
                  onChange={(e) => updateField('name', e.target.value)}
                  placeholder="e.g. Rajesh Nair"
                  aria-invalid={Boolean(errors.name)}
                  className={`bw-input w-full px-3 py-2 text-xs ${
                    errors.name ? 'border-red-400 focus:border-red-500' : ''
                  }`}
                />
                {errors.name && (
                  <p className="mt-1 flex items-center gap-1 text-[11px] text-red-600">
                    <AlertCircle className="h-3 w-3 shrink-0" />
                    <span>{errors.name}</span>
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="tm-employee-id"
                  className="mb-1.5 block text-xs font-medium text-[#18213B]"
                >
                  Employee ID <span className="text-red-500">*</span>
                </label>
                <input
                  id="tm-employee-id"
                  type="text"
                  value={values.employeeId}
                  onChange={(e) => updateField('employeeId', e.target.value)}
                  placeholder="e.g. EMP-1011"
                  aria-invalid={Boolean(errors.employeeId)}
                  className={`bw-input w-full px-3 py-2 text-xs uppercase ${
                    errors.employeeId ? 'border-red-400 focus:border-red-500' : ''
                  }`}
                />
                {errors.employeeId && (
                  <p className="mt-1 flex items-center gap-1 text-[11px] text-red-600">
                    <AlertCircle className="h-3 w-3 shrink-0" />
                    <span>{errors.employeeId}</span>
                  </p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="tm-email"
                  className="mb-1.5 block text-xs font-medium text-[#18213B]"
                >
                  Email Address <span className="text-red-500">*</span>
                </label>
                <input
                  id="tm-email"
                  type="email"
                  value={values.email}
                  onChange={(e) => updateField('email', e.target.value)}
                  placeholder="name@buildwise.in"
                  aria-invalid={Boolean(errors.email)}
                  className={`bw-input w-full px-3 py-2 text-xs ${
                    errors.email ? 'border-red-400 focus:border-red-500' : ''
                  }`}
                />
                {errors.email && (
                  <p className="mt-1 flex items-center gap-1 text-[11px] text-red-600">
                    <AlertCircle className="h-3 w-3 shrink-0" />
                    <span>{errors.email}</span>
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="tm-phone"
                  className="mb-1.5 block text-xs font-medium text-[#18213B]"
                >
                  Phone Number <span className="text-red-500">*</span>
                </label>
                <input
                  id="tm-phone"
                  type="tel"
                  value={values.phone}
                  onChange={(e) => updateField('phone', e.target.value)}
                  placeholder="+91 98450 21401"
                  aria-invalid={Boolean(errors.phone)}
                  className={`bw-input w-full px-3 py-2 text-xs ${
                    errors.phone ? 'border-red-400 focus:border-red-500' : ''
                  }`}
                />
                {errors.phone && (
                  <p className="mt-1 flex items-center gap-1 text-[11px] text-red-600">
                    <AlertCircle className="h-3 w-3 shrink-0" />
                    <span>{errors.phone}</span>
                  </p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="tm-role"
                  className="mb-1.5 block text-xs font-medium text-[#18213B]"
                >
                  Job Role <span className="text-red-500">*</span>
                </label>
                <select
                  id="tm-role"
                  value={values.role}
                  onChange={(e) => updateField('role', e.target.value as TeamRole)}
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
                  htmlFor="tm-department"
                  className="mb-1.5 block text-xs font-medium text-[#18213B]"
                >
                  Department <span className="text-red-500">*</span>
                </label>
                <select
                  id="tm-department"
                  value={values.department}
                  onChange={(e) =>
                    updateField('department', e.target.value as Department)
                  }
                  className="bw-input w-full px-3 py-2 text-xs"
                >
                  {ALL_DEPARTMENTS.map((dept) => (
                    <option key={dept} value={dept}>
                      {dept}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="tm-joining-date"
                  className="mb-1.5 block text-xs font-medium text-[#18213B]"
                >
                  Joining Date <span className="text-red-500">*</span>
                </label>
                <input
                  id="tm-joining-date"
                  type="date"
                  value={values.joiningDate}
                  onChange={(e) => updateField('joiningDate', e.target.value)}
                  aria-invalid={Boolean(errors.joiningDate)}
                  className={`bw-input w-full px-3 py-2 text-xs ${
                    errors.joiningDate
                      ? 'border-red-400 focus:border-red-500'
                      : ''
                  }`}
                />
                {errors.joiningDate && (
                  <p className="mt-1 flex items-center gap-1 text-[11px] text-red-600">
                    <AlertCircle className="h-3 w-3 shrink-0" />
                    <span>{errors.joiningDate}</span>
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="tm-availability"
                  className="mb-1.5 block text-xs font-medium text-[#18213B]"
                >
                  Availability Status <span className="text-red-500">*</span>
                </label>
                <select
                  id="tm-availability"
                  value={values.availability}
                  onChange={(e) =>
                    updateField(
                      'availability',
                      e.target.value as AvailabilityStatus,
                    )
                  }
                  className="bw-input w-full px-3 py-2 text-xs"
                >
                  {ALL_AVAILABILITY_STATUSES.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="w-full">
              <label
                htmlFor="tm-image-url"
                className="mb-1.5 block text-xs font-medium text-[#18213B]"
              >
                Profile Image URL <span className="text-[#64748B]">(Optional)</span>
              </label>
              <input
                id="tm-image-url"
                type="url"
                value={values.profileImageUrl}
                onChange={(e) => updateField('profileImageUrl', e.target.value)}
                placeholder="https://... or /images/avatar.webp (defaults to initials avatar)"
                aria-invalid={Boolean(errors.profileImageUrl)}
                className={`bw-input w-full px-3 py-2 text-xs ${
                  errors.profileImageUrl
                    ? 'border-red-400 focus:border-red-500'
                    : ''
                }`}
              />
              {errors.profileImageUrl && (
                <p className="mt-1 flex items-center gap-1 text-[11px] text-red-600">
                  <AlertCircle className="h-3 w-3 shrink-0" />
                  <span>{errors.profileImageUrl}</span>
                </p>
              )}
            </div>

            <div className="w-full">
              <label
                htmlFor="tm-description"
                className="mb-1.5 block text-xs font-medium text-[#18213B]"
              >
                Short Description <span className="text-[#64748B]">(Optional)</span>
              </label>
              <textarea
                id="tm-description"
                rows={4}
                value={values.description}
                onChange={(e) => updateField('description', e.target.value)}
                placeholder="Construction specialization, certifications, or primary site focus..."
                className="bw-input min-h-[104px] w-full resize-y px-3 py-2 text-xs leading-relaxed"
              />
            </div>
          </div>

          <div className="flex shrink-0 items-center justify-end gap-2.5 border-t border-[#E7ECF3] bg-[#F7F9FF] px-5 py-3.5 sm:px-6">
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
              {mode === 'create' ? 'Save Team Member' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export function TeamMemberFormModal(props: TeamMemberFormModalProps) {
  if (!props.isOpen) return null
  return (
    <TeamMemberFormBody
      key={`${props.mode}-${props.initialMember?.id ?? 'new'}`}
      mode={props.mode}
      initialMember={props.initialMember}
      existingMembers={props.existingMembers}
      onClose={props.onClose}
      onSubmit={props.onSubmit}
    />
  )
}
