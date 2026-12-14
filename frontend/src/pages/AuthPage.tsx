import { ArrowLeft } from 'lucide-react'
import { useState } from 'react'
import { AuthBrandingPanel } from '../components/auth/AuthBrandingPanel'
import { ForgotPasswordForm } from '../components/auth/ForgotPasswordForm'
import { LoginForm, type AuthView } from '../components/auth/LoginForm'
import { SignUpForm } from '../components/auth/SignUpForm'
import { BuildWiseLogo } from '../components/landing/BuildWiseLogo'

interface AuthPageProps {
  initialView?: AuthView
  onNavigate?: (path: string) => void
}

const VIEW_TO_PATH: Record<AuthView, string> = {
  login: '/login',
  signup: '/register',
  'forgot-password': '/forgot-password',
}

export function AuthPage({ initialView = 'login', onNavigate }: AuthPageProps) {
  const [view, setView] = useState<AuthView>(initialView)

  const handleSwitchView = (nextView: AuthView) => {
    setView(nextView)
    const nextPath = VIEW_TO_PATH[nextView]
    if (onNavigate) {
      onNavigate(nextPath)
    } else if (window.location.pathname !== nextPath) {
      window.history.pushState({}, '', nextPath)
    }
  }

  return (
    <div className="bg-aurora-landing relative flex min-h-screen flex-col overflow-x-clip text-[#18213B]">
      {/* Soft pastel aurora background depth */}
      <div
        className="pointer-events-none absolute inset-0 overflow-hidden"
        aria-hidden="true"
      >
        <div className="absolute -left-24 top-10 h-72 w-72 rounded-full bg-[#A9DFFF]/30 blur-3xl" />
        <div className="absolute -right-24 bottom-10 h-80 w-80 rounded-full bg-[#D9C8FF]/35 blur-3xl" />
      </div>

      {/* Mobile & Tablet Header */}
      <header className="relative z-10 flex items-center justify-between px-4 pt-4 sm:px-6 lg:hidden">
        <BuildWiseLogo />
        <a
          href="/"
          className="glass-panel inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium text-[#64748B] transition-colors hover:text-[#18213B]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Home</span>
        </a>
      </header>

      <main className="relative z-10 flex w-full flex-1">
        <div className="grid w-full flex-1 lg:min-h-screen lg:grid-cols-2">
          {/* Left Side — Branding Section fitting full page height & left half */}
          <AuthBrandingPanel />

          {/* Right Side — Authentication Forms */}
          <section
            aria-label="Authentication"
            className="flex items-center justify-center px-4 py-6 sm:px-8 lg:px-12 lg:py-8"
          >
            <div className="glass-panel w-full max-w-[440px] rounded-[18px] p-6 sm:p-8">
              {view !== 'forgot-password' && (
                <div
                  className="mb-6 grid grid-cols-2 rounded-[12px] border border-[#E7ECF3] bg-[#F7F9FF] p-1"
                  role="tablist"
                  aria-label="Authentication mode"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={view === 'login'}
                    onClick={() => handleSwitchView('login')}
                    className={`rounded-[9px] py-2 text-sm font-medium transition-all ${
                      view === 'login'
                        ? 'bg-white text-[#18213B] shadow-xs'
                        : 'text-[#64748B] hover:text-[#18213B]'
                    }`}
                  >
                    Login
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={view === 'signup'}
                    onClick={() => handleSwitchView('signup')}
                    className={`rounded-[9px] py-2 text-sm font-medium transition-all ${
                      view === 'signup'
                        ? 'bg-white text-[#18213B] shadow-xs'
                        : 'text-[#64748B] hover:text-[#18213B]'
                    }`}
                  >
                    Sign Up
                  </button>
                </div>
              )}

              {view === 'login' && (
                <LoginForm onSwitchView={handleSwitchView} />
              )}
              {view === 'signup' && (
                <SignUpForm onSwitchView={handleSwitchView} />
              )}
              {view === 'forgot-password' && (
                <ForgotPasswordForm onSwitchView={handleSwitchView} />
              )}
            </div>
          </section>
        </div>
      </main>
    </div>
  )
}
