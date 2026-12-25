import { useState, type FormEvent } from 'react'
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Database,
  FileCode2,
  RefreshCw,
  RotateCcw,
  Server,
  UserCheck,
  WifiOff,
} from 'lucide-react'
import { API_BASE_URL, DEFAULT_DEMO_USER } from '../api/fitquestClient'
import { useFitQuest } from '../context/useFitQuest'
import { formatDateTime } from '../utils/formatters'

const API_ROUTES = [
  {
    method: 'GET',
    route: '/',
    purpose: 'API root status & application metadata',
    supported: true,
  },
  {
    method: 'GET',
    route: '/health',
    purpose: 'PostgreSQL connection check & 5 required tables verification',
    supported: true,
  },
  {
    method: 'GET',
    route: '/api/health',
    purpose: 'Compatibility alias for /health',
    supported: true,
  },
  {
    method: 'POST',
    route: '/api/users',
    purpose: 'Resolve or create persistent demo user by email',
    supported: true,
  },
  {
    method: 'GET',
    route: '/api/users/{userId}/sessions',
    purpose: 'Fetch workout session summaries ordered by startedAt DESC',
    supported: true,
  },
  {
    method: 'GET',
    route: '/api/users/{userId}/statistics',
    purpose: 'Fetch COMPLETED session aggregates grouped by workoutType',
    supported: true,
  },
  {
    method: 'POST',
    route: '/api/sessions',
    purpose: 'Unity ingestion endpoint for completed sessions & workout_events',
    supported: true,
  },
  {
    method: 'GET',
    route: '/api/sessions/{sessionId}/events',
    purpose: 'Per-event workout timeline retrieval (not yet implemented in backend)',
    supported: false,
  },
]

export function SystemStatusPage() {
  const {
    rootInfo,
    health,
    user,
    activeUserId,
    isCustomUser,
    sessions,
    statistics,
    apiOnline,
    errorMessage,
    healthErrorMessage,
    lastRefreshAt,
    refreshing,
    refreshAll,
    inspectUserId,
    resetToDemoUser,
  } = useFitQuest()

  const [uuidInput, setUuidInput] = useState('')
  const [uuidError, setUuidError] = useState<string | null>(null)

  const handleInspectSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setUuidError(null)
    try {
      await inspectUserId(uuidInput)
      setUuidInput('')
    } catch (err) {
      setUuidError(err instanceof Error ? err.message : 'Invalid UUID')
    }
  }

  return (
    <div className="space-y-6">
      {/* Top Status Cards */}
      <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {/* Backend API Status */}
        <div className="rounded-2xl border border-slate-800/80 bg-slate-900/70 p-5">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2 text-xs font-medium tracking-wide text-slate-400 uppercase">
              <Server className="h-4 w-4 text-cyan-400" />
              Backend API
            </span>
            {apiOnline ? (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/15 px-2.5 py-0.5 text-xs font-medium text-emerald-300">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Connected
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-500/30 bg-rose-500/15 px-2.5 py-0.5 text-xs font-medium text-rose-300">
                <WifiOff className="h-3.5 w-3.5" />
                Offline
              </span>
            )}
          </div>

          <div className="mt-4 space-y-2 text-xs">
            <div className="flex justify-between gap-2">
              <span className="text-slate-400">Configured URL</span>
              <code className="rounded bg-slate-950 px-2 py-0.5 font-mono text-cyan-300">
                {API_BASE_URL}
              </code>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-slate-400">Application</span>
              <span className="font-medium text-slate-200">
                {rootInfo?.application ?? (apiOnline ? 'FitQuest MR API' : 'Unavailable')}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-slate-400">API Status</span>
              <span className="font-mono text-slate-200">
                {rootInfo?.status ?? (apiOnline ? 'ok' : 'unreachable')}
              </span>
            </div>
          </div>
        </div>

        {/* PostgreSQL Status */}
        <div className="rounded-2xl border border-slate-800/80 bg-slate-900/70 p-5">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2 text-xs font-medium tracking-wide text-slate-400 uppercase">
              <Database className="h-4 w-4 text-indigo-400" />
              PostgreSQL 18
            </span>
            {health?.postgresqlConnected && health.schemaReady ? (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/15 px-2.5 py-0.5 text-xs font-medium text-emerald-300">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Schema Ready
              </span>
            ) : health?.postgresqlConnected ? (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/15 px-2.5 py-0.5 text-xs font-medium text-amber-300">
                <AlertCircle className="h-3.5 w-3.5" />
                Missing Tables
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-500/30 bg-rose-500/15 px-2.5 py-0.5 text-xs font-medium text-rose-300">
                <WifiOff className="h-3.5 w-3.5" />
                Unavailable
              </span>
            )}
          </div>

          <div className="mt-4 space-y-2 text-xs">
            <div className="flex justify-between gap-2">
              <span className="text-slate-400">PostgreSQL Connected</span>
              <span className="font-mono text-slate-200">
                {health ? String(health.postgresqlConnected) : 'false / unknown'}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-slate-400">Database Name</span>
              <span className="font-mono text-slate-200">{health?.database ?? '—'}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-slate-400">Required Tables</span>
              <span className="font-mono text-slate-200 tabular-nums">
                {health ? `${health.requiredTablesFound} / 5` : '—'}
              </span>
            </div>
          </div>
        </div>

        {/* Refresh & Data Sync */}
        <div className="rounded-2xl border border-slate-800/80 bg-slate-900/70 p-5">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2 text-xs font-medium tracking-wide text-slate-400 uppercase">
              <Clock className="h-4 w-4 text-emerald-400" />
              Telemetry Sync
            </span>
            <button
              type="button"
              onClick={() => void refreshAll()}
              disabled={refreshing}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 text-xs font-medium text-slate-200 transition hover:border-cyan-500/40 disabled:opacity-50"
            >
              <RefreshCw className={`h-3 w-3 ${refreshing ? 'animate-spin' : ''}`} />
              Check Now
            </button>
          </div>

          <div className="mt-4 space-y-2 text-xs">
            <div className="flex justify-between gap-2">
              <span className="text-slate-400">Last Successful Refresh</span>
              <span className="text-right text-slate-200 tabular-nums">
                {lastRefreshAt ? formatDateTime(lastRefreshAt) : 'Not synced yet'}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-slate-400">Loaded Sessions</span>
              <span className="font-mono text-slate-200 tabular-nums">{sessions.length}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-slate-400">Grouped Statistics</span>
              <span className="font-mono text-slate-200 tabular-nums">
                {statistics.length} workout types
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Error Diagnostic Panel (shown whenever API or Health check fails) */}
      {errorMessage || healthErrorMessage ? (
        <section className="rounded-2xl border border-rose-500/30 bg-rose-950/20 p-5">
          <div className="flex items-start gap-3">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-400" />
            <div className="space-y-1.5 text-xs">
              <h3 className="text-sm font-semibold text-rose-200">Active Diagnostics Error</h3>
              {errorMessage ? <p className="text-rose-200/90">API Request: {errorMessage}</p> : null}
              {healthErrorMessage && healthErrorMessage !== errorMessage ? (
                <p className="text-rose-200/90">Health Endpoint: {healthErrorMessage}</p>
              ) : null}
              <p className="text-slate-400">
                Ensure the ASP.NET Core backend is running at{' '}
                <code className="font-mono text-slate-200">{API_BASE_URL}</code> and CORS allows
                origin{' '}
                <code className="font-mono text-slate-200">
                  {typeof window !== 'undefined' ? window.location.origin : 'http://localhost:5173'}
                </code>
                .
              </p>
            </div>
          </div>
        </section>
      ) : null}

      {/* Active Demo User Context & UUID Switcher */}
      <section className="rounded-2xl border border-slate-800/80 bg-slate-900/70 p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <UserCheck className="h-4 w-4 text-cyan-400" />
              <h2 className="text-base font-semibold text-white">Active Demo User Context</h2>
            </div>
            <p className="max-w-2xl text-xs text-slate-400">
              Per <code className="font-mono text-slate-300">API_CONTRACT.md</code>, this local
              development backend has no authentication system. The dashboard resolves the
              persistent demo profile via{' '}
              <code className="font-mono text-slate-300">POST /api/users</code> using{' '}
              <code className="font-mono text-slate-300">{DEFAULT_DEMO_USER.email}</code>.
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-3 text-xs">
              <span className="rounded-lg border border-slate-800 bg-slate-950 px-3 py-1.5 text-slate-300">
                Display Name:{' '}
                <strong className="text-white">{user?.displayName ?? 'Unavailable'}</strong>
              </span>
              <span className="rounded-lg border border-slate-800 bg-slate-950 px-3 py-1.5 font-mono text-cyan-300">
                UUID: {activeUserId ?? 'Unresolved'}
              </span>
            </div>
          </div>

          <form onSubmit={(e) => void handleInspectSubmit(e)} className="w-full max-w-md space-y-2">
            <label htmlFor="custom-uuid" className="block text-xs font-medium text-slate-300">
              Inspect another User UUID (optional)
            </label>
            <div className="flex gap-2">
              <input
                id="custom-uuid"
                type="text"
                value={uuidInput}
                onChange={(e) => setUuidInput(e.target.value)}
                placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
                className="min-w-0 flex-1 rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 font-mono text-xs text-slate-100 placeholder-slate-600 focus:border-cyan-500/50 focus:outline-none"
              />
              <button
                type="submit"
                className="rounded-xl border border-cyan-500/30 bg-cyan-500/15 px-3.5 py-2 text-xs font-medium text-cyan-200 transition hover:bg-cyan-500/25"
              >
                Load
              </button>
              {isCustomUser ? (
                <button
                  type="button"
                  onClick={() => void resetToDemoUser()}
                  title="Reset to default FitQuest Demo user"
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-300 hover:bg-slate-800"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Demo
                </button>
              ) : null}
            </div>
            {uuidError ? <p className="text-xs text-rose-400">{uuidError}</p> : null}
          </form>
        </div>
      </section>

      {/* API Contract Integration Summary */}
      <section className="rounded-2xl border border-slate-800/80 bg-slate-900/70 p-5">
        <div className="mb-4 flex items-center gap-2">
          <FileCode2 className="h-4 w-4 text-indigo-400" />
          <div>
            <h2 className="text-base font-semibold text-white">
              API Contract Integration &amp; Coverage
            </h2>
            <p className="text-xs text-slate-400">
              Exact routes defined in FitQuest.Api without backend modifications
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px] text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400">
                <th className="pb-2.5 pr-4">Method</th>
                <th className="pb-2.5 pr-4">Route</th>
                <th className="pb-2.5 pr-4">Purpose</th>
                <th className="pb-2.5 text-right">Backend Support</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {API_ROUTES.map((item) => (
                <tr key={`${item.method}-${item.route}`}>
                  <td className="py-2.5 pr-4">
                    <span
                      className={`inline-block rounded px-2 py-0.5 font-mono text-[11px] font-semibold ${
                        item.method === 'POST'
                          ? 'bg-indigo-500/15 text-indigo-300'
                          : 'bg-cyan-500/15 text-cyan-300'
                      }`}
                    >
                      {item.method}
                    </span>
                  </td>
                  <td className="py-2.5 pr-4 font-mono text-slate-200">{item.route}</td>
                  <td className="py-2.5 pr-4 text-slate-400">{item.purpose}</td>
                  <td className="py-2.5 text-right">
                    {item.supported ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-medium text-emerald-300">
                        Available
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-medium text-amber-300">
                        Contract Gap
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
