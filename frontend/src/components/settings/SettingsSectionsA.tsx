import {
  Building2,
  CheckCircle2,
  Info,
  Pencil,
  RotateCcw,
  User,
} from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { INITIAL_COMPANY_SETTINGS } from '../../mock/notificationsData'
import type {
  CompanySettings,
  UserProfileSettings,
} from '../../types/notifications'
import { validateEmail } from '../auth/authValidation'
import { getInitials } from '../projects/projectStatusStyles'
import { TeamAvatar } from '../team/TeamAvatar'
import {
  isValidOptionalImageUrl,
  normalizeIndianPhone,
} from '../team/teamStatusStyles'

interface ProfileSettingsTabProps {
  profile: UserProfileSettings
  onSaveProfile: (next: UserProfileSettings) => void
}

interface ProfileErrors {
  fullName?: string
  email?: string
  phone?: string
  jobRole?: string
  profileImageUrl?: string
}

export function ProfileSettingsTab({
  profile,
  onSaveProfile,
}: ProfileSettingsTabProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [draft, setDraft] = useState<UserProfileSettings>(profile)
  const [errors, setErrors] = useState<ProfileErrors>({})
  const [savedNotice, setSavedNotice] = useState<string | null>(null)

  const beginEdit = () => {
    setDraft(profile)
    setErrors({})
    setSavedNotice(null)
    setIsEditing(true)
  }

  const handleCancel = () => {
    setDraft(profile)
    setErrors({})
    setIsEditing(false)
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const nextErrors: ProfileErrors = {}

    if (draft.fullName.trim().length < 2) {
      nextErrors.fullName = 'Full name must be at least 2 characters.'
    }
    const emailErr = validateEmail(draft.email)
    if (emailErr) nextErrors.email = emailErr

    const normalizedPhone = normalizeIndianPhone(draft.phone)
    if (!normalizedPhone) {
      nextErrors.phone =
        'Enter a valid Indian phone number (e.g. +91 98201 44210 or 10 digits).'
    }

    if (!draft.jobRole.trim()) {
      nextErrors.jobRole = 'Job role is required.'
    }

    if (!isValidOptionalImageUrl(draft.profileImageUrl)) {
      nextErrors.profileImageUrl =
        'Provide a valid http(s):// or /images/... path (or leave blank for initials).'
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }

    const sanitizedName = draft.fullName.trim()
    const nextProfile: UserProfileSettings = {
      ...draft,
      fullName: sanitizedName,
      email: draft.email.trim(),
      phone: normalizedPhone ?? draft.phone.trim(),
      jobRole: draft.jobRole.trim(),
      avatarInitials: getInitials(sanitizedName),
      profileImageUrl: draft.profileImageUrl.trim(),
    }

    onSaveProfile(nextProfile)
    setDraft(nextProfile)
    setErrors({})
    setIsEditing(false)
    setSavedNotice('Profile settings updated and synced with the top navigation bar.')
  }

  const displayed = isEditing ? draft : profile

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E7ECF3] pb-4">
        <div>
          <h3 className="flex items-center gap-2 text-base font-semibold text-[#18213B]">
            <User className="h-4 w-4 text-[#215DE9]" />
            <span>Profile Settings</span>
          </h3>
          <p className="mt-0.5 text-xs text-[#64748B]">
            Manage your personal details, avatar display, and topbar header preferences.
          </p>
        </div>

        {!isEditing && (
          <button
            type="button"
            onClick={beginEdit}
            className="bw-btn-primary inline-flex cursor-pointer items-center gap-1.5 px-3.5 py-2 text-xs font-semibold"
          >
            <Pencil className="h-3.5 w-3.5" />
            <span>Edit Profile</span>
          </button>
        )}
      </div>

      {savedNotice && (
        <div
          role="status"
          className="flex items-center justify-between gap-2 rounded-xl border border-[#63D2A1]/50 bg-[#63D2A1]/15 px-3.5 py-2.5 text-xs font-medium text-emerald-900"
        >
          <span className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" />
            <span>{savedNotice}</span>
          </span>
          <button
            type="button"
            onClick={() => setSavedNotice(null)}
            className="cursor-pointer font-semibold hover:underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Avatar Preview Header */}
      <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-[#E7ECF3] bg-[#F7F9FF] p-4">
        <TeamAvatar
          name={displayed.fullName || 'User'}
          initials={getInitials(displayed.fullName || 'BuildWise User')}
          avatarColor="bg-gradient-to-br from-[#215DE9] to-[#4389F5] text-white"
          imageUrl={
            isValidOptionalImageUrl(displayed.profileImageUrl)
              ? displayed.profileImageUrl
              : ''
          }
          size="lg"
        />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-[#18213B]">
            {displayed.fullName}
          </p>
          <p className="truncate text-xs text-[#64748B]">
            {displayed.jobRole} · {displayed.email}
          </p>
          <p className="mt-1 text-[11px] text-[#64748B]">
            Changes immediately reflect in the dashboard profile menu (frontend state only).
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="profile-full-name"
              className="mb-1 block text-xs font-medium text-[#18213B]"
            >
              Full Name <span className="text-red-500">*</span>
            </label>
            <input
              id="profile-full-name"
              type="text"
              disabled={!isEditing}
              value={displayed.fullName}
              onChange={(e) =>
                setDraft((prev) => ({ ...prev, fullName: e.target.value }))
              }
              className="bw-input h-9 w-full px-3 text-xs disabled:bg-[#F7F9FF] disabled:text-[#64748B]"
            />
            {errors.fullName && (
              <p className="mt-1 text-[11px] text-red-600">{errors.fullName}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="profile-email"
              className="mb-1 block text-xs font-medium text-[#18213B]"
            >
              Email Address <span className="text-red-500">*</span>
            </label>
            <input
              id="profile-email"
              type="email"
              disabled={!isEditing}
              value={displayed.email}
              onChange={(e) =>
                setDraft((prev) => ({ ...prev, email: e.target.value }))
              }
              className="bw-input h-9 w-full px-3 text-xs disabled:bg-[#F7F9FF] disabled:text-[#64748B]"
            />
            {errors.email && (
              <p className="mt-1 text-[11px] text-red-600">{errors.email}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="profile-phone"
              className="mb-1 block text-xs font-medium text-[#18213B]"
            >
              Phone Number <span className="text-red-500">*</span>
            </label>
            <input
              id="profile-phone"
              type="tel"
              disabled={!isEditing}
              value={displayed.phone}
              onChange={(e) =>
                setDraft((prev) => ({ ...prev, phone: e.target.value }))
              }
              placeholder="+91 98201 44210"
              className="bw-input h-9 w-full px-3 text-xs disabled:bg-[#F7F9FF] disabled:text-[#64748B]"
            />
            {errors.phone && (
              <p className="mt-1 text-[11px] text-red-600">{errors.phone}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="profile-role"
              className="mb-1 block text-xs font-medium text-[#18213B]"
            >
              Job Role <span className="text-red-500">*</span>
            </label>
            <input
              id="profile-role"
              type="text"
              disabled={!isEditing}
              value={displayed.jobRole}
              onChange={(e) =>
                setDraft((prev) => ({ ...prev, jobRole: e.target.value }))
              }
              className="bw-input h-9 w-full px-3 text-xs disabled:bg-[#F7F9FF] disabled:text-[#64748B]"
            />
            {errors.jobRole && (
              <p className="mt-1 text-[11px] text-red-600">{errors.jobRole}</p>
            )}
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor="profile-avatar-url"
              className="mb-1 block text-xs font-medium text-[#18213B]"
            >
              Profile Image URL <span className="text-[#64748B]">(optional)</span>
            </label>
            <input
              id="profile-avatar-url"
              type="url"
              disabled={!isEditing}
              value={displayed.profileImageUrl}
              onChange={(e) =>
                setDraft((prev) => ({
                  ...prev,
                  profileImageUrl: e.target.value,
                }))
              }
              placeholder="Leave blank to use monogram initials (e.g. AV)"
              className="bw-input h-9 w-full px-3 text-xs disabled:bg-[#F7F9FF] disabled:text-[#64748B]"
            />
            {errors.profileImageUrl && (
              <p className="mt-1 text-[11px] text-red-600">
                {errors.profileImageUrl}
              </p>
            )}
          </div>
        </div>

        {/* Display Preferences */}
        <div className="space-y-2.5 rounded-2xl border border-[#E7ECF3] bg-[#FAFBFD] p-4">
          <p className="text-xs font-semibold text-[#18213B]">
            Display Preferences
          </p>

          <label className="flex items-center justify-between gap-3 text-xs">
            <span className="text-[#18213B]">
              Show role subtitle in topbar profile dropdown
            </span>
            <input
              type="checkbox"
              disabled={!isEditing}
              checked={displayed.showRoleInMenu}
              onChange={(e) =>
                setDraft((prev) => ({
                  ...prev,
                  showRoleInMenu: e.target.checked,
                }))
              }
              className="h-4 w-4 accent-[#215DE9]"
            />
          </label>

          <label className="flex items-center justify-between gap-3 text-xs">
            <span className="text-[#18213B]">
              Show user initials pill on topbar navigation trigger
            </span>
            <input
              type="checkbox"
              disabled={!isEditing}
              checked={displayed.showGreetingName}
              onChange={(e) =>
                setDraft((prev) => ({
                  ...prev,
                  showGreetingName: e.target.checked,
                }))
              }
              className="h-4 w-4 accent-[#215DE9]"
            />
          </label>
        </div>

        {isEditing && (
          <div className="flex items-center justify-end gap-2.5 border-t border-[#E7ECF3] pt-3">
            <button
              type="button"
              onClick={handleCancel}
              className="bw-btn-secondary cursor-pointer px-4 py-2 text-xs font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="bw-btn-primary cursor-pointer px-4 py-2 text-xs font-semibold"
            >
              Save Changes
            </button>
          </div>
        )}
      </form>
    </div>
  )
}

interface CompanySettingsTabProps {
  company: CompanySettings
  onSaveCompany: (next: CompanySettings) => void
  onResetCompany: () => void
}

interface CompanyErrors {
  companyName?: string
  companyEmail?: string
  contactNumber?: string
  officeAddress?: string
  city?: string
  state?: string
  country?: string
  website?: string
}

export function CompanySettingsTab({
  company,
  onSaveCompany,
  onResetCompany,
}: CompanySettingsTabProps) {
  const [draft, setDraft] = useState<CompanySettings>(company)
  const [errors, setErrors] = useState<CompanyErrors>({})
  const [savedNotice, setSavedNotice] = useState<string | null>(null)

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const nextErrors: CompanyErrors = {}

    if (draft.companyName.trim().length < 2) {
      nextErrors.companyName = 'Company name is required.'
    }
    const emailErr = validateEmail(draft.companyEmail)
    if (emailErr) nextErrors.companyEmail = emailErr

    const normalizedPhone = normalizeIndianPhone(draft.contactNumber)
    if (!normalizedPhone) {
      nextErrors.contactNumber =
        'Enter a valid Indian business contact number (e.g. +91 80412 88900).'
    }

    if (!draft.officeAddress.trim()) {
      nextErrors.officeAddress = 'Office address is required.'
    }
    if (!draft.city.trim()) nextErrors.city = 'City is required.'
    if (!draft.state.trim()) nextErrors.state = 'State is required.'
    if (!draft.country.trim()) nextErrors.country = 'Country is required.'

    const trimmedWebsite = draft.website.trim()
    if (
      trimmedWebsite &&
      !trimmedWebsite.startsWith('https://') &&
      !trimmedWebsite.startsWith('http://')
    ) {
      nextErrors.website = 'Website URL must start with https:// or http://.'
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }

    const updated: CompanySettings = {
      companyName: draft.companyName.trim(),
      companyEmail: draft.companyEmail.trim(),
      contactNumber: normalizedPhone ?? draft.contactNumber.trim(),
      officeAddress: draft.officeAddress.trim(),
      city: draft.city.trim(),
      state: draft.state.trim(),
      country: draft.country.trim(),
      website: trimmedWebsite,
    }
    onSaveCompany(updated)
    setDraft(updated)
    setErrors({})
    setSavedNotice('Company details saved for this frontend workspace session.')
  }

  return (
    <div className="space-y-4">
      <div className="border-b border-[#E7ECF3] pb-4">
        <h3 className="flex items-center gap-2 text-base font-semibold text-[#18213B]">
          <Building2 className="h-4 w-4 text-[#215DE9]" />
          <span>Company Settings</span>
        </h3>
        <p className="mt-0.5 text-xs text-[#64748B]">
          Organization details used across project documentation, billing headers, and reports.
        </p>
      </div>

      <div className="flex items-start gap-2 rounded-xl border border-[#AFC5FF]/60 bg-[#F0F4FF]/80 px-3.5 py-2.5 text-xs text-[#64748B]">
        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#215DE9]" />
        <span>
          Frontend demonstration settings only — persistent organization records require future Django backend integration.
        </span>
      </div>

      {savedNotice && (
        <div
          role="status"
          className="flex items-center justify-between gap-2 rounded-xl border border-[#63D2A1]/50 bg-[#63D2A1]/15 px-3.5 py-2.5 text-xs font-medium text-emerald-900"
        >
          <span className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" />
            <span>{savedNotice}</span>
          </span>
          <button
            type="button"
            onClick={() => setSavedNotice(null)}
            className="cursor-pointer font-semibold hover:underline"
          >
            Dismiss
          </button>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="company-name"
              className="mb-1 block text-xs font-medium text-[#18213B]"
            >
              Company Name <span className="text-red-500">*</span>
            </label>
            <input
              id="company-name"
              type="text"
              value={draft.companyName}
              onChange={(e) =>
                setDraft((prev) => ({ ...prev, companyName: e.target.value }))
              }
              className="bw-input h-9 w-full px-3 text-xs"
            />
            {errors.companyName && (
              <p className="mt-1 text-[11px] text-red-600">
                {errors.companyName}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="company-email"
              className="mb-1 block text-xs font-medium text-[#18213B]"
            >
              Company Email <span className="text-red-500">*</span>
            </label>
            <input
              id="company-email"
              type="email"
              value={draft.companyEmail}
              onChange={(e) =>
                setDraft((prev) => ({ ...prev, companyEmail: e.target.value }))
              }
              className="bw-input h-9 w-full px-3 text-xs"
            />
            {errors.companyEmail && (
              <p className="mt-1 text-[11px] text-red-600">
                {errors.companyEmail}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="company-phone"
              className="mb-1 block text-xs font-medium text-[#18213B]"
            >
              Contact Number <span className="text-red-500">*</span>
            </label>
            <input
              id="company-phone"
              type="tel"
              value={draft.contactNumber}
              onChange={(e) =>
                setDraft((prev) => ({ ...prev, contactNumber: e.target.value }))
              }
              className="bw-input h-9 w-full px-3 text-xs"
            />
            {errors.contactNumber && (
              <p className="mt-1 text-[11px] text-red-600">
                {errors.contactNumber}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="company-website"
              className="mb-1 block text-xs font-medium text-[#18213B]"
            >
              Company Website
            </label>
            <input
              id="company-website"
              type="url"
              value={draft.website}
              onChange={(e) =>
                setDraft((prev) => ({ ...prev, website: e.target.value }))
              }
              placeholder="https://buildwiseai.in"
              className="bw-input h-9 w-full px-3 text-xs"
            />
            {errors.website && (
              <p className="mt-1 text-[11px] text-red-600">{errors.website}</p>
            )}
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor="company-address"
              className="mb-1 block text-xs font-medium text-[#18213B]"
            >
              Office Address <span className="text-red-500">*</span>
            </label>
            <input
              id="company-address"
              type="text"
              value={draft.officeAddress}
              onChange={(e) =>
                setDraft((prev) => ({ ...prev, officeAddress: e.target.value }))
              }
              className="bw-input h-9 w-full px-3 text-xs"
            />
            {errors.officeAddress && (
              <p className="mt-1 text-[11px] text-red-600">
                {errors.officeAddress}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="company-city"
              className="mb-1 block text-xs font-medium text-[#18213B]"
            >
              City <span className="text-red-500">*</span>
            </label>
            <input
              id="company-city"
              type="text"
              value={draft.city}
              onChange={(e) =>
                setDraft((prev) => ({ ...prev, city: e.target.value }))
              }
              className="bw-input h-9 w-full px-3 text-xs"
            />
            {errors.city && (
              <p className="mt-1 text-[11px] text-red-600">{errors.city}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="company-state"
              className="mb-1 block text-xs font-medium text-[#18213B]"
            >
              State <span className="text-red-500">*</span>
            </label>
            <input
              id="company-state"
              type="text"
              value={draft.state}
              onChange={(e) =>
                setDraft((prev) => ({ ...prev, state: e.target.value }))
              }
              className="bw-input h-9 w-full px-3 text-xs"
            />
            {errors.state && (
              <p className="mt-1 text-[11px] text-red-600">{errors.state}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="company-country"
              className="mb-1 block text-xs font-medium text-[#18213B]"
            >
              Country <span className="text-red-500">*</span>
            </label>
            <input
              id="company-country"
              type="text"
              value={draft.country}
              onChange={(e) =>
                setDraft((prev) => ({ ...prev, country: e.target.value }))
              }
              className="bw-input h-9 w-full px-3 text-xs"
            />
            {errors.country && (
              <p className="mt-1 text-[11px] text-red-600">{errors.country}</p>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-[#E7ECF3] pt-3">
          <button
            type="button"
            onClick={() => {
              onResetCompany()
              setDraft(INITIAL_COMPANY_SETTINGS)
              setSavedNotice('Company details reset to defaults.')
              setErrors({})
            }}
            className="bw-btn-secondary inline-flex cursor-pointer items-center gap-1.5 px-3.5 py-2 text-xs font-medium"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset Defaults</span>
          </button>
          <button
            type="submit"
            className="bw-btn-primary cursor-pointer px-4 py-2 text-xs font-semibold"
          >
            Save Changes
          </button>
        </div>
      </form>
    </div>
  )
}
