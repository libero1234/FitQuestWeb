import { useState, type ReactNode } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import {
  Activity,
  Database,
  History,
  LayoutDashboard,
  Menu,
  RefreshCw,
  Server,
  UserCheck,
  X,
} from 'lucide-react'
import { API_BASE_URL } from '../api/fitquestClient'
import { useFitQuest } from '../context/useFitQuest'
import { formatDateTime } from '../utils/formatters'
import { OfflineBanner } from './StateFeedback'

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/history', label: 'Workout History', icon: History, end: false },
  { to: '/status', label: 'System Status', icon: Server, end: false },
]

function resolvePageTitle(pathname: string): { title: string; subtitle: string } {
  if (pathname === '/') {
    return {
      title: 'Performance Overview',
      subtitle: 'Live XR & simulation workout telemetry synced from PostgreSQL',
    }
  }
  if (pathname === '/history') {
    return {
      title: 'Workout History',
      subtitle: 'Search and filter recorded Punch, Reach, and Reaction sessions',
    }
  }
  if (pathname.startsWith('/sessions/')) {
    return {
      title: 'Session Details',
      subtitle: 'Detailed metrics, reaction statistics, and session metadata',
    }
  }
  if (pathname === '/status') {
    return {
      title: 'System Status & API Health',
      subtitle: 'Backend connectivity, PostgreSQL schema readiness, and active user context',
    }
  }
  return {
    title: 'FitQuest MR',
    subtitle: 'Companion Analytics Dashboard',
  }
}

export function Layout({ children }: { children: ReactNode }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const location = useLocation()
  const {
    apiOnline,
    health,
    user,
    isCustomUser,
    refreshing,
    refreshAll,
    lastRefreshAt,
    errorMessage,
  } = useFitQuest()

  const pageMeta = resolvePageTitle(location.pathname)
  const dbReady = Boolean(health?.postgresqlConnected && health?.schemaReady)

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between">
      <div>
        <div className="flex items-center gap-3 px-4 py-5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-500 to-indigo-600 text-white shadow-lg shadow-cyan-500/20">
            <Activity className="h-5 w-5" />
          </div>
          <div>
            <div className="text-sm font-bold tracking-tight text-white">FitQuest MR</div>
            <div className="text-[11px] font-medium text-slate-400">Companion Dashboard</div>
          </div>
        </div>

        <nav className="mt-4 space-y-1 px-3" aria-label="Primary Navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                    isActive
                      ? 'bg-cyan-500/15 text-cyan-300 ring-1 ring-inset ring-cyan-500/30'
                      : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'
                  }`
                }
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            )
          })}
        </nav>

        <div className="mt-8 px-4">
          <div className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
            Workout Modules
          </div>
          <div className="mt-2.5 space-y-2 text-xs text-slate-400">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-rose-400" />
              <span>XR Punch Training</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-cyan-400" />
              <span>XR Reach Training</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-amber-400" />
              <span>XR Reaction Challenge</span>
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-3 border-t border-slate-800/80 p-4">
        <div className="rounded-xl border border-slate-800/90 bg-slate-900/70 p-3">
          <div className="flex items-center justify-between text-xs">
            <span className="flex items-center gap-1.5 font-medium text-slate-300">
              <Database className="h-3.5 w-3.5 text-slate-400" />
              API &amp; Postgres
            </span>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-medium ${
                apiOnline && dbReady
                  ? 'bg-emerald-500/15 text-emerald-300'
                  : apiOnline
                    ? 'bg-amber-500/15 text-amber-300'
                    : 'bg-rose-500/15 text-rose-300'
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  apiOnline && dbReady
                    ? 'bg-emerald-400'
                    : apiOnline
                      ? 'bg-amber-400'
                      : 'bg-rose-400'
                }`}
              />
              <span key={apiOnline && dbReady ? 'online' : apiOnline ? 'degraded' : 'offline'}>
                {apiOnline && dbReady ? 'Online' : apiOnline ? 'Degraded' : 'Offline'}
              </span>
            </span>
          </div>
          <div className="mt-2 truncate font-mono text-[11px] text-slate-500" title={API_BASE_URL}>
            {API_BASE_URL}
          </div>
        </div>

        <div className="rounded-xl border border-slate-800/90 bg-slate-900/70 p-3">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-300">
            <UserCheck className="h-3.5 w-3.5 text-cyan-400" />
            <span className="truncate">{user?.displayName ?? 'FitQuest Demo'}</span>
          </div>
          <div className="mt-1 truncate font-mono text-[10px] text-slate-500" title={user?.userId}>
            <span key={user?.userId ?? 'resolving'}>
              {user?.userId ?? 'Resolving UUID...'}
            </span>
          </div>
          <div className="mt-1.5 text-[10px] text-slate-500">
            {isCustomUser ? 'Custom UUID inspection' : 'Persistent demo profile (no auth)'}
          </div>
        </div>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-[#090d16] text-slate-100 lg:flex">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-slate-800/80 bg-[#0b111e] lg:sticky lg:top-0 lg:block lg:h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen ? (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-10 flex w-72 max-w-[85vw] flex-col border-r border-slate-800 bg-[#0b111e]">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              className="absolute top-4 right-4 rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
              aria-label="Close navigation"
            >
              <X className="h-5 w-5" />
            </button>
            {sidebarContent}
          </aside>
        </div>
      ) : null}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-[#090d16]/85 backdrop-blur-md">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="inline-flex rounded-xl border border-slate-800 bg-slate-900 p-2 text-slate-300 hover:bg-slate-800 lg:hidden"
                aria-label="Open navigation"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div className="min-w-0">
                <h1 className="truncate text-lg font-semibold tracking-tight text-white sm:text-xl">
                  {pageMeta.title}
                </h1>
                <p className="hidden truncate text-xs text-slate-400 sm:block">
                  {pageMeta.subtitle}
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-3">
              {lastRefreshAt ? (
                <div className="hidden text-right text-[11px] text-slate-400 md:block">
                  <div>Last synced</div>
                  <div className="tabular-nums text-slate-300">{formatDateTime(lastRefreshAt)}</div>
                </div>
              ) : null}
              <button
                type="button"
                onClick={() => void refreshAll()}
                disabled={refreshing}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-700/80 bg-slate-900 px-3.5 py-2 text-xs font-medium text-slate-200 transition hover:border-cyan-500/40 hover:bg-slate-800 disabled:opacity-50"
              >
                <RefreshCw className={`h-3.5 w-3.5 text-cyan-400 ${refreshing ? 'animate-spin' : ''}`} />
                <span className="hidden sm:inline">{refreshing ? 'Syncing...' : 'Refresh'}</span>
              </button>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {!apiOnline && errorMessage ? (
            <OfflineBanner
              errorMessage={errorMessage}
              onRetry={() => void refreshAll()}
              retrying={refreshing}
            />
          ) : null}
          {children}
        </main>
      </div>
    </div>
  )
}
