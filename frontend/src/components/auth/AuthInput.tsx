import type { InputHTMLAttributes, ReactNode } from 'react'

interface AuthInputProps extends InputHTMLAttributes<HTMLInputElement> {
  id: string
  label: string
  icon?: ReactNode
  error?: string
  hint?: string
}

export function AuthInput({
  id,
  label,
  icon,
  error,
  hint,
  className = '',
  ...rest
}: AuthInputProps) {
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined

  return (
    <div>
      <label
        htmlFor={id}
        className="mb-1.5 block text-sm font-medium text-[#18213B]"
      >
        {label}
      </label>
      <div className="relative">
        {icon && (
          <span
            className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-[#64748B]"
            aria-hidden="true"
          >
            {icon}
          </span>
        )}
        <input
          id={id}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy}
          className={`bw-input w-full rounded-[12px] py-2.5 pr-3.5 text-sm text-[#18213B] ${
            icon ? 'pl-10' : 'pl-3.5'
          } ${
            error
              ? 'border-red-400 focus:border-red-500 focus:shadow-[0_0_0_3px_rgba(239,68,68,0.14)]'
              : ''
          } ${className}`.trim()}
          {...rest}
        />
      </div>
      {error ? (
        <p id={`${id}-error`} role="alert" className="mt-1.5 text-xs font-medium text-red-600">
          {error}
        </p>
      ) : (
        hint && (
          <p id={`${id}-hint`} className="mt-1.5 text-xs text-[#64748B]">
            {hint}
          </p>
        )
      )}
    </div>
  )
}
