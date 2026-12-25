import { AlertTriangle, Database, Inbox, RefreshCw, WifiOff } from 'lucide-react'
import { API_BASE_URL } from '../api/fitquestClient'

export function DashboardSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[0, 1, 2, 3].map((idx) => (
          <div
            key={idx}
            className="h-32 rounded-2xl border border-slate-800/80 bg-slate-900/60 p-5"
          >
            <div className="h-4 w-24 rounded bg-slate-800" />
            <div className="mt-4 h-8 w-28 rounded bg-slate-800" />
            <div className="mt-3 h-3 w-36 rounded bg-slate-800/70" />
          </div>
        ))}
      </div>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="h-80 rounded-2xl border border-slate-800/80 bg-slate-900/60 lg:col-span-2" />
        <div className="h-80 rounded-2xl border border-slate-800/80 bg-slate-900/60" />
      </div>
      <div className="h-64 rounded-2xl border border-slate-800/80 bg-slate-900/60" />
    </div>
  )
}

export function OfflineApiCard({
  errorMessage,
  onRetry,
  retrying,
}: {
  errorMessage: string
  onRetry: () => void
  retrying?: boolean
}) {
  return (
    <div className="rounded-2xl border border-rose-500/30 bg-rose-950/20 p-6 shadow-lg">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-4">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-rose-500/30 bg-rose-500/15 text-rose-400">
            <WifiOff className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-rose-200">
              FitQuest Backend API Unreachable
            </h3>
            <p className="mt-1 text-sm text-rose-200/80">{errorMessage}</p>
            <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-slate-300">
              <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900/80 px-2.5 py-1 font-mono">
                <Database className="h-3.5 w-3.5 text-slate-400" />
                Target: {API_BASE_URL}
              </span>
              <span className="text-slate-400">
                {/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?(\/|$)/i.test(API_BASE_URL) ? (
                  <>
                    Start API locally with{' '}
                    <code className="rounded bg-slate-900 px-1.5 py-0.5 font-mono text-slate-200">
                      dotnet run --launch-profile http
                    </code>
                  </>
                ) : (
                  'Verify the hosted API is running and allows CORS from this origin (free tiers may sleep when idle).'
                )}
              </span>
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={onRetry}
          disabled={retrying}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-rose-400/30 bg-rose-500/20 px-4 py-2 text-sm font-medium text-rose-100 transition hover:bg-rose-500/30 disabled:opacity-50"
        >
          <RefreshCw className={`h-4 w-4 ${retrying ? 'animate-spin' : ''}`} />
          {retrying ? 'Checking...' : 'Retry Connection'}
        </button>
      </div>
    </div>
  )
}

export function OfflineBanner({
  errorMessage,
  onRetry,
  retrying,
}: {
  errorMessage: string
  onRetry: () => void
  retrying?: boolean
}) {
  return (
    <div className="mb-6 flex flex-col gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-200 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-start gap-3">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
        <div>
          <span className="font-medium">Backend connection issue:</span>{' '}
          <span className="text-amber-100/90">{errorMessage}</span>
        </div>
      </div>
      <button
        type="button"
        onClick={onRetry}
        disabled={retrying}
        className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-lg border border-amber-400/30 bg-amber-500/20 px-3 py-1.5 text-xs font-medium text-amber-100 transition hover:bg-amber-500/30 sm:self-center"
      >
        <RefreshCw className={`h-3.5 w-3.5 ${retrying ? 'animate-spin' : ''}`} />
        Reconnect
      </button>
    </div>
  )
}

export function EmptyStateCard({
  title,
  description,
  action,
}: {
  title: string
  description: string
  action?: React.ReactNode
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-800 bg-slate-900/40 px-6 py-14 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-slate-800 bg-slate-900 text-slate-400">
        <Inbox className="h-6 w-6" />
      </div>
      <h3 className="mt-4 text-base font-semibold text-slate-200">{title}</h3>
      <p className="mt-1.5 max-w-md text-sm text-slate-400">{description}</p>
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  )
}
