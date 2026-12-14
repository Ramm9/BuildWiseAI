import { ArrowRight, CheckCircle2, Mail } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { AuthInput } from './AuthInput'
import { PasswordInput } from './PasswordInput'
import { validateLoginForm, type LoginErrors } from './authValidation'

export type AuthView = 'login' | 'signup' | 'forgot-password'

interface LoginFormProps {
  onSwitchView: (view: AuthView) => void
}

export function LoginForm({ onSwitchView }: LoginFormProps) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [rememberMe, setRememberMe] = useState(false)
  const [errors, setErrors] = useState<LoginErrors>({})
  const [submitted, setSubmitted] = useState(false)

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const nextErrors = validateLoginForm(email, password)
    setErrors(nextErrors)
    setSubmitted(Object.keys(nextErrors).length === 0)
  }

  return (
    <div>
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-[#18213B]">
          Welcome back
        </h2>
        <p className="mt-1.5 text-sm text-[#64748B]">
          Sign in to access your BuildWise AI construction workspace.
        </p>
      </div>

      {submitted && (
        <div
          role="status"
          className="mt-5 flex items-start gap-2.5 rounded-[12px] border border-[#63D2A1]/45 bg-[#63D2A1]/12 px-3.5 py-3 text-xs leading-relaxed text-emerald-950"
        >
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#63D2A1]" />
          <span>
            Login inputs validated for <strong>{email.trim()}</strong> (frontend
            preview only). Backend authentication is not connected yet.
          </span>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
        <AuthInput
          id="login-email"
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
            if (submitted) setSubmitted(false)
          }}
        />

        <PasswordInput
          id="login-password"
          label="Password"
          autoComplete="current-password"
          placeholder="Enter your password"
          value={password}
          error={errors.password}
          onChange={(e) => {
            setPassword(e.target.value)
            if (errors.password) {
              setErrors((prev) => ({ ...prev, password: undefined }))
            }
            if (submitted) setSubmitted(false)
          }}
        />

        <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
          <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-[#64748B] select-none">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="h-4 w-4 rounded border-[#E7ECF3] accent-[#215DE9]"
            />
            <span>Remember me</span>
          </label>

          <button
            type="button"
            onClick={() => onSwitchView('forgot-password')}
            className="text-sm font-medium text-[#215DE9] transition-colors hover:text-[#1A4BC4] focus:outline-none focus-visible:underline"
          >
            Forgot password?
          </button>
        </div>

        <button
          type="submit"
          className="bw-btn-primary mt-2 flex w-full cursor-pointer items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold focus:outline-none focus-visible:ring-2 focus-visible:ring-[#215DE9] focus-visible:ring-offset-2"
        >
          <span>Login</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-[#64748B]">
        Don&apos;t have an account?{' '}
        <button
          type="button"
          onClick={() => onSwitchView('signup')}
          className="font-semibold text-[#215DE9] transition-colors hover:text-[#1A4BC4] focus:outline-none focus-visible:underline"
        >
          Create new account
        </button>
      </p>
    </div>
  )
}
