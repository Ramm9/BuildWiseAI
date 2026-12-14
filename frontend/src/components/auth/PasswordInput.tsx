import { Eye, EyeOff, Lock } from 'lucide-react'
import { useState, type InputHTMLAttributes } from 'react'

interface PasswordInputProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  id: string
  label: string
  error?: string
  hint?: string
}

export function PasswordInput({
  id,
  label,
  error,
  hint,
  className = '',
  ...rest
}: PasswordInputProps) {
  const [visible, setVisible] = useState(false)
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
        <span
          className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-[#64748B]"
          aria-hidden="true"
        >
          <Lock className="h-4 w-4" />
        </span>
        <input
          id={id}
          type={visible ? 'text' : 'password'}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy}
          className={`bw-input w-full rounded-[12px] py-2.5 pl-10 pr-11 text-sm text-[#18213B] ${
            error
              ? 'border-red-400 focus:border-red-500 focus:shadow-[0_0_0_3px_rgba(239,68,68,0.14)]'
              : ''
          } ${className}`.trim()}
          {...rest}
        />
        <button
          type="button"
          onClick={() => setVisible((prev) => !prev)}
          aria-label={visible ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`}
          aria-pressed={visible}
          className="absolute inset-y-0 right-1.5 my-1 flex w-8 items-center justify-center rounded-lg text-[#64748B] transition-colors hover:bg-[#F0F4FF] hover:text-[#18213B] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#215DE9]"
        >
          {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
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
