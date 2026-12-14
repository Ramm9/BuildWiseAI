import { ArrowLeft, CheckCircle2, Mail, Send } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { AuthInput } from './AuthInput'
import type { AuthView } from './LoginForm'
import { validateEmail } from './authValidation'

interface ForgotPasswordFormProps {
  onSwitchView: (view: AuthView) => void
}

export function ForgotPasswordForm({ onSwitchView }: ForgotPasswordFormProps) {
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [sentEmail, setSentEmail] = useState('')

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const emailError = validateEmail(email)
    if (emailError) {
      setError(emailError)
      setSentEmail('')
      return
    }
    setError('')
    setSentEmail(email.trim())
  }

  return (
    <div>
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-[#18213B]">
          Reset your password
        </h2>
        <p className="mt-1.5 text-sm text-[#64748B]">
          Enter your work email and we&apos;ll send you a link to reset your
          password.
        </p>
      </div>

      {sentEmail ? (
        <div
          role="status"
          className="mt-6 rounded-[14px] border border-[#63D2A1]/45 bg-[#63D2A1]/12 p-4 text-sm text-emerald-950"
        >
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#63D2A1]" />
            <div>
              <p className="font-semibold">Reset link ready (demo)</p>
              <p className="mt-1 text-xs leading-relaxed text-emerald-900">
                If an account exists for <strong>{sentEmail}</strong>, reset
                instructions have been prepared. This is a frontend-only
                demonstration.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setSentEmail('')
              setEmail('')
            }}
            className="mt-3 text-xs font-semibold text-[#215DE9] transition-colors hover:text-[#1A4BC4]"
          >
            Try another email address
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
          <AuthInput
            id="forgot-email"
            label="Email address"
            type="email"
            autoComplete="email"
            placeholder="you@company.com"
            icon={<Mail className="h-4 w-4" />}
            value={email}
            error={error}
            onChange={(e) => {
              setEmail(e.target.value)
              if (error) setError('')
            }}
          />

          <button
            type="submit"
            className="bw-btn-primary mt-2 flex w-full cursor-pointer items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold focus:outline-none focus-visible:ring-2 focus-visible:ring-[#215DE9] focus-visible:ring-offset-2"
          >
            <Send className="h-4 w-4" />
            <span>Send Reset Link</span>
          </button>
        </form>
      )}

      <div className="mt-6 flex justify-center">
        <button
          type="button"
          onClick={() => onSwitchView('login')}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#64748B] transition-colors hover:text-[#18213B] focus:outline-none focus-visible:text-[#215DE9]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Login</span>
        </button>
      </div>
    </div>
  )
}
