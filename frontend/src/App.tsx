import { useCallback, useEffect, useState, type MouseEvent } from 'react'
import type { AuthView } from './components/auth/LoginForm'
import { AuthPage } from './pages/AuthPage'
import { DashboardPage } from './pages/DashboardPage'
import { LandingPage } from './pages/LandingPage'
import type { DashboardRoute } from './types/dashboard'

const VALID_DASHBOARD_ROUTES: DashboardRoute[] = [
  '/app/dashboard',
  '/app/projects',
  '/app/tasks',
  '/app/budget',
  '/app/materials',
  '/app/team',
  '/app/site-progress',
  '/app/documents',
  '/app/ai-assistant',
  '/app/reports',
  '/app/notifications',
  '/app/settings',
]

function resolveAuthView(pathname: string): AuthView | null {
  const normalized = pathname.replace(/\/+$/, '') || '/'
  if (normalized === '/login') return 'login'
  if (normalized === '/register' || normalized === '/signup') return 'signup'
  if (normalized === '/forgot-password') return 'forgot-password'
  return null
}

function resolveDashboardRoute(pathname: string): DashboardRoute | null {
  const normalized = pathname.replace(/\/+$/, '') || '/'
  if (normalized === '/app') return '/app/dashboard'
  if (VALID_DASHBOARD_ROUTES.includes(normalized as DashboardRoute)) {
    return normalized as DashboardRoute
  }
  if (normalized.startsWith('/app/projects/')) return '/app/projects'
  if (normalized.startsWith('/app/')) return '/app/dashboard'
  return null
}

function resolveProjectIdFromPath(pathname: string): string | null {
  const normalized = pathname.replace(/\/+$/, '') || '/'
  if (!normalized.startsWith('/app/projects/')) return null
  const rawId = normalized.slice('/app/projects/'.length).split('/')[0]
  return rawId || null
}

function App() {
  const [pathname, setPathname] = useState(() => window.location.pathname)

  useEffect(() => {
    const onPopState = () => {
      setPathname(window.location.pathname)
    }
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [])

  const navigate = useCallback((nextPath: string) => {
    const normalized = nextPath.replace(/\/+$/, '') || '/'
    const current = window.location.pathname.replace(/\/+$/, '') || '/'
    if (current === normalized) {
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }
    window.history.pushState({}, '', normalized)
    setPathname(normalized)
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [])

  const handleLinkCapture = (event: MouseEvent<HTMLDivElement>) => {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return
    }

    const target = event.target
    if (!(target instanceof Element)) return
    const anchor = target.closest('a[href]')
    if (!anchor) return

    const href = anchor.getAttribute('href')
    const linkTarget = anchor.getAttribute('target')
    if (
      !href ||
      !href.startsWith('/') ||
      href.startsWith('//') ||
      (linkTarget && linkTarget !== '_self')
    ) {
      return
    }

    event.preventDefault()
    navigate(href)
  }

  const dashboardRoute = resolveDashboardRoute(pathname)
  const selectedProjectId = resolveProjectIdFromPath(pathname)
  const authView = dashboardRoute ? null : resolveAuthView(pathname)

  return (
    <div onClick={handleLinkCapture}>
      {dashboardRoute ? (
        <DashboardPage
          activeRoute={dashboardRoute}
          selectedProjectId={selectedProjectId}
          onNavigatePath={navigate}
        />
      ) : authView ? (
        <AuthPage
          key={authView}
          initialView={authView}
          onNavigate={navigate}
        />
      ) : (
        <LandingPage />
      )}
    </div>
  )
}

export default App
