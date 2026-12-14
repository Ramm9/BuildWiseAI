import { AlertCircle, Package, X } from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'
import type {
  Material,
  MaterialCategory,
  MaterialFormValues,
  Supplier,
  UnitOfMeasurement,
} from '../../types/material'
import type { Project } from '../../types/project'
import {
  ALL_MATERIAL_CATEGORIES,
  ALL_UNITS_OF_MEASUREMENT,
} from './inventoryMath'

interface MaterialFormModalProps {
  isOpen: boolean
  mode: 'create' | 'edit'
  initialMaterial?: Material | null
  fixedProjectId?: string | null
  projects: Project[]
  suppliers: Supplier[]
  onClose: () => void
  onSubmit: (values: MaterialFormValues) => void
}

type FormErrors = Partial<Record<keyof MaterialFormValues, string>>

function getInitialValues(
  material: Material | null | undefined,
  fixedProjectId: string | null | undefined,
  defaultSupplierId: string,
): MaterialFormValues {
  if (material) {
    return {
      name: material.name,
      description: material.description,
      category: material.category,
      projectId: material.projectId,
      unit: material.unit,
      reorderLevel: String(material.reorderLevel),
      supplierId: material.supplierId,
      storageLocation: material.storageLocation,
    }
  }
  return {
    name: '',
    description: '',
    category: 'Cement',
    projectId: fixedProjectId ?? '',
    unit: 'Bags',
    reorderLevel: '50',
    supplierId: defaultSupplierId,
    storageLocation: '',
  }
}

function validateMaterialForm(values: MaterialFormValues): FormErrors {
  const errors: FormErrors = {}

  if (!values.name.trim()) {
    errors.name = 'Material name is required.'
  } else if (values.name.trim().length < 2) {
    errors.name = 'Material name must be at least 2 characters.'
  }

  if (!values.description.trim()) {
    errors.description = 'Material description is required.'
  }

  if (!values.projectId) {
    errors.projectId = 'Project selection is required.'
  }

  if (!values.supplierId) {
    errors.supplierId = 'Supplier selection is required.'
  }

  if (!values.storageLocation.trim()) {
    errors.storageLocation = 'Storage location is required.'
  }

  const parsedReorder = Number(values.reorderLevel)
  if (!values.reorderLevel.trim()) {
    errors.reorderLevel = 'Reorder level is required.'
  } else if (!Number.isFinite(parsedReorder) || parsedReorder < 0) {
    errors.reorderLevel = 'Reorder level cannot be negative.'
  }

  return errors
}

interface MaterialFormBodyProps {
  mode: 'create' | 'edit'
  initialMaterial?: Material | null
  fixedProjectId?: string | null
  projects: Project[]
  suppliers: Supplier[]
  onClose: () => void
  onSubmit: (values: MaterialFormValues) => void
}

function MaterialFormBody({
  mode,
  initialMaterial,
  fixedProjectId,
  projects,
  suppliers,
  onClose,
  onSubmit,
}: MaterialFormBodyProps) {
  const [values, setValues] = useState<MaterialFormValues>(() =>
    getInitialValues(
      initialMaterial,
      fixedProjectId,
      suppliers[0]?.id ?? '',
    ),
  )
  const [errors, setErrors] = useState<FormErrors>({})

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose()
      }
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [onClose])

  const selectableProjects = projects.filter(
    (item) => !item.archived || item.id === values.projectId,
  )

  const updateField = <K extends keyof MaterialFormValues>(
    key: K,
    value: MaterialFormValues[K],
  ) => {
    setValues((prev) => ({ ...prev, [key]: value }))
    if (errors[key]) {
      setErrors((prev) => {
        const next = { ...prev }
        delete next[key]
        return next
      })
    }
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const validationErrors = validateMaterialForm(values)
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      return
    }
    onSubmit({
      ...values,
      name: values.name.trim(),
      description: values.description.trim(),
      storageLocation: values.storageLocation.trim(),
      reorderLevel: values.reorderLevel.trim(),
    })
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#18213B]/35 p-3 sm:p-5"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="material-form-modal-title"
    >
      <div
        onClick={(event) => event.stopPropagation()}
        className="surface-card-elevated flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-[18px]"
      >
        <div className="flex items-start justify-between gap-3 border-b border-[#E7ECF3] bg-white px-5 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F0F4FF] text-[#215DE9]">
              <Package className="h-4.5 w-4.5" />
            </span>
            <div>
              <h2
                id="material-form-modal-title"
                className="text-base font-semibold text-[#18213B] sm:text-lg"
              >
                {mode === 'create' ? 'Add Material' : 'Edit Material'}
              </h2>
              <p className="text-xs text-[#64748B]">
                {mode === 'create'
                  ? 'Register a construction material, threshold reorder level, and primary supplier.'
                  : `Updating catalog metadata for ${initialMaterial?.id ?? 'material'}.`}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close material form"
            className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-[#E7ECF3] text-[#64748B] hover:bg-[#F7F9FF]"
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
            {/* Material Name + Project */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="material-name"
                  className="mb-1.5 block text-xs font-medium text-[#18213B]"
                >
                  Material Name <span className="text-red-500">*</span>
                </label>
                <input
                  id="material-name"
                  type="text"
                  value={values.name}
                  onChange={(e) => updateField('name', e.target.value)}
                  placeholder="e.g. OPC 53 Grade Ultra-Strength Cement"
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
                  htmlFor="material-project"
                  className="mb-1.5 block text-xs font-medium text-[#18213B]"
                >
                  Project <span className="text-red-500">*</span>
                </label>
                <select
                  id="material-project"
                  value={values.projectId}
                  disabled={Boolean(fixedProjectId) && mode === 'create'}
                  onChange={(e) => updateField('projectId', e.target.value)}
                  aria-invalid={Boolean(errors.projectId)}
                  className={`bw-input w-full px-3 py-2 text-xs disabled:bg-[#F7F9FF] disabled:text-[#64748B] ${
                    errors.projectId
                      ? 'border-red-400 focus:border-red-500'
                      : ''
                  }`}
                >
                  <option value="">Select project...</option>
                  {selectableProjects.map((project) => (
                    <option key={project.id} value={project.id}>
                      {project.name} ({project.id})
                    </option>
                  ))}
                </select>
                {errors.projectId && (
                  <p className="mt-1 flex items-center gap-1 text-[11px] text-red-600">
                    <AlertCircle className="h-3 w-3 shrink-0" />
                    <span>{errors.projectId}</span>
                  </p>
                )}
              </div>
            </div>

            {/* Description */}
            <div>
              <label
                htmlFor="material-description"
                className="mb-1.5 block text-xs font-medium text-[#18213B]"
              >
                Material Description <span className="text-red-500">*</span>
              </label>
              <textarea
                id="material-description"
                rows={2}
                value={values.description}
                onChange={(e) => updateField('description', e.target.value)}
                placeholder="Specify grade, nominal dimensions, certification standard, or application scope..."
                aria-invalid={Boolean(errors.description)}
                className={`bw-input w-full resize-none px-3 py-2 text-xs ${
                  errors.description
                    ? 'border-red-400 focus:border-red-500'
                    : ''
                }`}
              />
              {errors.description && (
                <p className="mt-1 flex items-center gap-1 text-[11px] text-red-600">
                  <AlertCircle className="h-3 w-3 shrink-0" />
                  <span>{errors.description}</span>
                </p>
              )}
            </div>

            {/* Category + Unit + Reorder Level */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label
                  htmlFor="material-category"
                  className="mb-1.5 block text-xs font-medium text-[#18213B]"
                >
                  Material Category
                </label>
                <select
                  id="material-category"
                  value={values.category}
                  onChange={(e) =>
                    updateField('category', e.target.value as MaterialCategory)
                  }
                  className="bw-input w-full px-3 py-2 text-xs"
                >
                  {ALL_MATERIAL_CATEGORIES.map((categoryOpt) => (
                    <option key={categoryOpt} value={categoryOpt}>
                      {categoryOpt}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="material-unit"
                  className="mb-1.5 block text-xs font-medium text-[#18213B]"
                >
                  Unit of Measurement
                </label>
                <select
                  id="material-unit"
                  value={values.unit}
                  onChange={(e) =>
                    updateField('unit', e.target.value as UnitOfMeasurement)
                  }
                  className="bw-input w-full px-3 py-2 text-xs"
                >
                  {ALL_UNITS_OF_MEASUREMENT.map((unitOpt) => (
                    <option key={unitOpt} value={unitOpt}>
                      {unitOpt}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="material-reorder"
                  className="mb-1.5 block text-xs font-medium text-[#18213B]"
                >
                  Reorder Level <span className="text-red-500">*</span>
                </label>
                <input
                  id="material-reorder"
                  type="number"
                  min="0"
                  step="1"
                  value={values.reorderLevel}
                  onChange={(e) => updateField('reorderLevel', e.target.value)}
                  aria-invalid={Boolean(errors.reorderLevel)}
                  className={`bw-input w-full px-3 py-2 text-xs ${
                    errors.reorderLevel
                      ? 'border-red-400 focus:border-red-500'
                      : ''
                  }`}
                />
                {errors.reorderLevel && (
                  <p className="mt-1 flex items-center gap-1 text-[11px] text-red-600">
                    <AlertCircle className="h-3 w-3 shrink-0" />
                    <span>{errors.reorderLevel}</span>
                  </p>
                )}
              </div>
            </div>

            {/* Supplier + Storage Location */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="material-supplier"
                  className="mb-1.5 block text-xs font-medium text-[#18213B]"
                >
                  Primary Supplier <span className="text-red-500">*</span>
                </label>
                <select
                  id="material-supplier"
                  value={values.supplierId}
                  onChange={(e) => updateField('supplierId', e.target.value)}
                  aria-invalid={Boolean(errors.supplierId)}
                  className={`bw-input w-full px-3 py-2 text-xs ${
                    errors.supplierId
                      ? 'border-red-400 focus:border-red-500'
                      : ''
                  }`}
                >
                  <option value="">Select supplier...</option>
                  {suppliers.map((sup) => (
                    <option key={sup.id} value={sup.id}>
                      {sup.name} ({sup.contactPerson})
                    </option>
                  ))}
                </select>
                {errors.supplierId && (
                  <p className="mt-1 flex items-center gap-1 text-[11px] text-red-600">
                    <AlertCircle className="h-3 w-3 shrink-0" />
                    <span>{errors.supplierId}</span>
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="material-location"
                  className="mb-1.5 block text-xs font-medium text-[#18213B]"
                >
                  Storage Location <span className="text-red-500">*</span>
                </label>
                <input
                  id="material-location"
                  type="text"
                  value={values.storageLocation}
                  onChange={(e) =>
                    updateField('storageLocation', e.target.value)
                  }
                  placeholder="e.g. Tower A Covered Dry Shed 1"
                  aria-invalid={Boolean(errors.storageLocation)}
                  className={`bw-input w-full px-3 py-2 text-xs ${
                    errors.storageLocation
                      ? 'border-red-400 focus:border-red-500'
                      : ''
                  }`}
                />
                {errors.storageLocation && (
                  <p className="mt-1 flex items-center gap-1 text-[11px] text-red-600">
                    <AlertCircle className="h-3 w-3 shrink-0" />
                    <span>{errors.storageLocation}</span>
                  </p>
                )}
              </div>
            </div>

            {mode === 'create' && (
              <p className="rounded-xl border border-[#E7ECF3] bg-[#F7F9FF] px-3.5 py-2.5 text-[11px] text-[#64748B]">
                New materials start at <strong className="text-[#18213B]">0 available stock</strong> until a Stock In delivery transaction is recorded, keeping inventory ledger totals verifiable.
              </p>
            )}
          </div>

          <div className="flex flex-col-reverse gap-2 border-t border-[#E7ECF3] bg-[#F7F9FF] px-5 py-3.5 sm:flex-row sm:items-center sm:justify-end sm:px-6">
            <button
              type="button"
              onClick={onClose}
              className="bw-btn-secondary cursor-pointer px-4 py-2 text-xs font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="bw-btn-primary cursor-pointer px-5 py-2 text-xs font-medium"
            >
              {mode === 'create' ? 'Save Material' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export function MaterialFormModal({
  isOpen,
  mode,
  initialMaterial,
  fixedProjectId,
  projects,
  suppliers,
  onClose,
  onSubmit,
}: MaterialFormModalProps) {
  if (!isOpen) return null

  const formKey =
    mode === 'edit' && initialMaterial
      ? `edit-mat-${initialMaterial.id}`
      : `create-mat-${fixedProjectId ?? 'global'}`

  return (
    <MaterialFormBody
      key={formKey}
      mode={mode}
      initialMaterial={initialMaterial}
      fixedProjectId={fixedProjectId}
      projects={projects}
      suppliers={suppliers}
      onClose={onClose}
      onSubmit={onSubmit}
    />
  )
}
