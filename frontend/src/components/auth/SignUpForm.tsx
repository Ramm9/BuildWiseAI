import { ArrowRight, CheckCircle2, Mail, User } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { AuthInput } from './AuthInput'
import type { AuthView } from './LoginForm'
import { PasswordInput } from './PasswordInput'
import { validateSignUpForm, type SignUpErrors } from './authValidation'

interface SignUpFormProps {
  onSwitchView: (view: AuthView) => void
}

export function SignUpForm({ onSwitchView }: SignUpFormProps) {
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [errors, setErrors] = useState<SignUpErrors>({})
  const [submittedName, setSubmittedName] = useState('')

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const nextErrors = validateSignUpForm(
      fullName,
      email,
      password,
      confirmPassword,
    )
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length === 0) {
      setSubmittedName(fullName.trim())
    } else {
      setSubmittedName('')
    }
  }

  return (
    <div>
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-[#18213B]">
          Create your account
        </h2>
        <p className="mt-1.5 text-sm text-[#64748B]">
          Start managing construction schedules, budgets, and AI insights.
        </p>
      </div>

      {submittedName && (
        <div
          role="status"
          className="mt-5 flex items-start gap-2.5 rounded-[12px] border border-[#63D2A1]/45 bg-[#63D2A1]/12 px-3.5 py-3 text-xs leading-relaxed text-emerald-950"
        >
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#63D2A1]" />
          <span>
            Account form validated for <strong>{submittedName}</strong>{' '}
            (frontend preview only). No backend account was created yet.
          </span>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
        <AuthInput
          id="signup-fullname"
          label="Full name"
          type="text"
          autoComplete="name"
          placeholder="Jordan Alvarez"
          icon={<User className="h-4 w-4" />}
          value={fullName}
          error={errors.fullName}
          onChange={(e) => {
            setFullName(e.target.value)
            if (errors.fullName) {
              setErrors((prev) => ({ ...prev, fullName: undefined }))
            }
            if (submittedName) setSubmittedName('')
          }}
        />

        <AuthInput
          id="signup-email"
          label="Email address"
          type="email"
          autoComplete="email"
          placeholder="you@company.com"
          icon={<Mail className="h-4 w-4" />}
          value={email}
          error={errors.email}
          onChange={(e) => {
            setEmail(e.target.value)
            if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }))
            if (submittedName) setSubmittedName('')
          }}
        />

        <PasswordInput
          id="signup-password"
          label="Password"
          autoComplete="new-password"
          placeholder="Create a password"
          hint="Use at least 8 characters."
          value={password}
          error={errors.password}
          onChange={(e) => {
            setPassword(e.target.value)
            if (errors.password) {
              setErrors((prev) => ({ ...prev, password: undefined }))
            }
            if (submittedName) setSubmittedName('')
          }}
        />

        <PasswordInput
          id="signup-confirm-password"
          label="Confirm password"
          autoComplete="new-password"
          placeholder="Re-enter your password"
          value={confirmPassword}
          error={errors.confirmPassword}
          onChange={(e) => {
            setConfirmPassword(e.target.value)
            if (errors.confirmPassword) {
              setErrors((prev) => ({ ...prev, confirmPassword: undefined }))
            }
            if (submittedName) setSubmittedName('')
          }}
        />

        <button
          type="submit"
          className="bw-btn-primary mt-2 flex w-full cursor-pointer items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold focus:outline-none focus-visible:ring-2 focus-visible:ring-[#215DE9] focus-visible:ring-offset-2"
        >
          <span>Create Account</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-[#64748B]">
        Already have an account?{' '}
        <button
          type="button"
          onClick={() => onSwitchView('login')}
          className="font-semibold text-[#215DE9] transition-colors hover:text-[#1A4BC4] focus:outline-none focus-visible:underline"
        >
          Sign in
        </button>
      </p>
    </div>
  )
}
