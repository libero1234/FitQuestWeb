import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  Calendar,
  Check,
  Clock,
  Copy,
  Crosshair,
  Flame,
  Gamepad2,
  Gauge,
  Info,
  ListChecks,
  Trophy,
  Zap,
} from 'lucide-react'
import { DifficultyBadge, SimulatedBadge, WorkoutTypeBadge } from '../components/Badges'
import {
  DashboardSkeleton,
  EmptyStateCard,
  OfflineApiCard,
} from '../components/StateFeedback'
import { useFitQuest } from '../context/useFitQuest'
import {
  computeActualDurationMs,
  formatAccuracy,
  formatDateTime,
  formatDuration,
  formatInputMode,
  formatNumber,
  formatReactionMs,
} from '../utils/formatters'

export function SessionDetailsPage() {
  const { sessionId } = useParams<{ sessionId: string }>()
  const { sessions, loading, apiOnline, errorMessage, refreshAll, refreshing } = useFitQuest()
  const [copied, setCopied] = useState(false)

  const session = useMemo(
    () => sessions.find((item) => item.sessionId === sessionId),
    [sessions, sessionId],
  )

  const handleCopyUuid = async () => {
    if (!session) return
    try {
      await navigator.clipboard.writeText(session.sessionId)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      // Clipboard API may be unavailable in restricted contexts
    }
  }

  if (loading) {
    return <DashboardSkeleton />
  }

  if (!apiOnline && sessions.length === 0 && errorMessage) {
    return (
      <OfflineApiCard
        errorMessage={errorMessage}
        onRetry={() => void refreshAll()}
        retrying={refreshing}
      />
    )
  }

  if (!session) {
    return (
      <div className="space-y-4">
        <Link
          to="/history"
          className="inline-flex items-center gap-2 text-xs font-medium text-slate-400 transition hover:text-cyan-300"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Workout History
        </Link>
        <EmptyStateCard
          title="Session Not Found"
          description={`No workout session matching UUID "${sessionId ?? ''}" was returned by the API for the active user.`}
          action={
            <Link
              to="/history"
              className="rounded-xl border border-cyan-500/30 bg-cyan-500/15 px-4 py-2 text-xs font-medium text-cyan-200 hover:bg-cyan-500/25"
            >
              Return to Workout History
            </Link>
          }
        />
      </div>
    )
  }

  const exactSpanMs = computeActualDurationMs(session)
  const totalAttempts = session.hits + session.misses

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/history"
          className="inline-flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-900/70 px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:border-slate-700 hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to History
        </Link>

        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-300">
          Status: {session.status}
        </span>
      </div>

      {/* Header Overview Card */}
      <section className="rounded-2xl border border-slate-800/80 bg-slate-900/70 p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <WorkoutTypeBadge workoutType={session.workoutType} />
              <SimulatedBadge isSimulated={session.isSimulated} />
              <DifficultyBadge difficulty={session.difficulty} />
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-slate-400">Session UUID:</span>
              <code className="rounded-lg border border-slate-800 bg-slate-950 px-2.5 py-1 font-mono text-xs text-slate-200">
                {session.sessionId}
              </code>
              <button
                type="button"
                onClick={() => void handleCopyUuid()}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-700/80 bg-slate-950 px-2.5 py-1 text-xs text-slate-300 transition hover:border-cyan-500/40 hover:text-cyan-200"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-400" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    Copy
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="flex items-center gap-6 border-t border-slate-800 pt-4 lg:border-t-0 lg:pt-0">
            <div>
              <div className="text-xs text-slate-400">Recorded Score</div>
              <div className="mt-0.5 text-3xl font-bold text-white tabular-nums">
                {formatNumber(session.score)}
              </div>
            </div>
            <div className="h-10 w-px bg-slate-800" />
            <div>
              <div className="text-xs text-slate-400">Accuracy</div>
              <div className="mt-0.5 text-3xl font-bold text-emerald-300 tabular-nums">
                {formatAccuracy(session.accuracy)}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Workout Metrics Grid */}
      <section className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        <div className="rounded-2xl border border-slate-800/80 bg-slate-900/70 p-4">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <Trophy className="h-3.5 w-3.5 text-amber-400" />
            Score
          </div>
          <div className="mt-2 text-2xl font-bold text-white tabular-nums">
            {formatNumber(session.score)}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-800/80 bg-slate-900/70 p-4">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <Crosshair className="h-3.5 w-3.5 text-emerald-400" />
            Hits / Misses
          </div>
          <div className="mt-2 text-2xl font-bold tabular-nums">
            <span className="text-emerald-300">{formatNumber(session.hits)}</span>
            <span className="mx-1.5 text-slate-600">/</span>
            <span className="text-rose-300">{formatNumber(session.misses)}</span>
          </div>
          <div className="mt-1 text-[11px] text-slate-500 tabular-nums">
            {formatNumber(totalAttempts)} total targets
          </div>
        </div>

        <div className="rounded-2xl border border-slate-800/80 bg-slate-900/70 p-4">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <Flame className="h-3.5 w-3.5 text-rose-400" />
            Max Combo
          </div>
          <div className="mt-2 text-2xl font-bold text-white tabular-nums">
            {formatNumber(session.maxCombo)}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-800/80 bg-slate-900/70 p-4">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <Gauge className="h-3.5 w-3.5 text-cyan-400" />
            Accuracy
          </div>
          <div className="mt-2 text-2xl font-bold text-emerald-300 tabular-nums">
            {formatAccuracy(session.accuracy)}
          </div>
        </div>

        <div className="col-span-2 rounded-2xl border border-slate-800/80 bg-slate-900/70 p-4 sm:col-span-1">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <Clock className="h-3.5 w-3.5 text-indigo-400" />
            Duration
          </div>
          <div className="mt-2 text-2xl font-bold text-white tabular-nums">
            {formatDuration(session.durationSeconds)}
          </div>
          {exactSpanMs !== null && session.durationSeconds === 0 ? (
            <div className="mt-1 text-[11px] text-slate-500 tabular-nums">
              {exactSpanMs} ms elapsed
            </div>
          ) : null}
        </div>
      </section>

      {/* Reaction Time & Session Metadata */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Reaction Time Statistics */}
        <div className="rounded-2xl border border-slate-800/80 bg-slate-900/70 p-5">
          <div className="flex items-center gap-2.5">
            <Zap className="h-4 w-4 text-amber-400" />
            <h2 className="text-base font-semibold text-white">Reaction Time Statistics</h2>
          </div>
          <p className="mt-1 text-xs text-slate-400">
            Latency metrics stored on the session record (`bestReactionMs`, `avgReactionMs`)
          </p>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
              <div className="text-xs text-slate-400">Best Reaction Time</div>
              <div
                className={`mt-1.5 text-xl font-semibold tabular-nums ${
                  session.bestReactionMs !== null ? 'text-amber-300' : 'text-slate-500'
                }`}
              >
                {formatReactionMs(session.bestReactionMs)}
              </div>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
              <div className="text-xs text-slate-400">Average Reaction Time</div>
              <div
                className={`mt-1.5 text-xl font-semibold tabular-nums ${
                  session.avgReactionMs !== null ? 'text-cyan-300' : 'text-slate-500'
                }`}
              >
                {formatReactionMs(session.avgReactionMs)}
              </div>
            </div>
          </div>

          {session.bestReactionMs === null && session.avgReactionMs === null ? (
            <p className="mt-4 text-xs text-slate-400">
              Reaction timings are <code className="font-mono text-slate-300">null</code> for this
              session (typically recorded only in XR Reaction Challenge sessions).
            </p>
          ) : null}
        </div>

        {/* Input Mode & Timestamps */}
        <div className="rounded-2xl border border-slate-800/80 bg-slate-900/70 p-5">
          <div className="flex items-center gap-2.5">
            <Calendar className="h-4 w-4 text-cyan-400" />
            <h2 className="text-base font-semibold text-white">Input Mode &amp; Timestamps</h2>
          </div>
          <p className="mt-1 text-xs text-slate-400">
            Hardware/simulation context and exact UTC timestamps returned by PostgreSQL
          </p>

          <dl className="mt-4 space-y-3 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/70 pb-2.5">
              <dt className="flex items-center gap-1.5 text-slate-400">
                <Gamepad2 className="h-3.5 w-3.5" />
                Input Mode
              </dt>
              <dd className="text-right">
                <span className="font-medium text-slate-200">
                  {formatInputMode(session.inputMode)}
                </span>
                <span className="ml-2 rounded bg-slate-950 px-1.5 py-0.5 font-mono text-[11px] text-slate-400">
                  {session.inputMode}
                </span>
              </dd>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/70 pb-2.5">
              <dt className="text-slate-400">Difficulty</dt>
              <dd>
                <DifficultyBadge difficulty={session.difficulty} />
              </dd>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/70 pb-2.5">
              <dt className="text-slate-400">Started At</dt>
              <dd className="text-right tabular-nums">
                <div className="font-medium text-slate-200">
                  {formatDateTime(session.startedAt)}
                </div>
                <div className="font-mono text-[11px] text-slate-500">{session.startedAt}</div>
              </dd>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <dt className="text-slate-400">Ended At</dt>
              <dd className="text-right tabular-nums">
                <div className="font-medium text-slate-200">{formatDateTime(session.endedAt)}</div>
                {session.endedAt ? (
                  <div className="font-mono text-[11px] text-slate-500">{session.endedAt}</div>
                ) : null}
              </dd>
            </div>
          </dl>
        </div>
      </section>

      {/* Workout Events (Honest API Contract Notice) */}
      <section className="rounded-2xl border border-slate-800/80 bg-slate-900/70 p-5">
        <div className="flex items-center gap-2.5">
          <ListChecks className="h-4 w-4 text-indigo-400" />
          <h2 className="text-base font-semibold text-white">Workout Events</h2>
        </div>

        <div className="mt-4 flex items-start gap-3.5 rounded-xl border border-indigo-500/25 bg-indigo-500/10 p-4 text-xs text-slate-300">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-indigo-300" />
          <div className="space-y-1.5 leading-relaxed">
            <p className="font-medium text-indigo-200">
              Per-event logs are not exposed by the current backend read API
            </p>
            <p className="text-slate-300/90">
              According to <code className="font-mono text-indigo-200">API_CONTRACT.md</code>,
              Unity uploads granular <code className="font-mono text-indigo-200">events[]</code> via{' '}
              <code className="font-mono text-indigo-200">POST /api/sessions</code> into{' '}
              <code className="font-mono text-indigo-200">public.workout_events</code>. However,
              the current read endpoint{' '}
              <code className="font-mono text-indigo-200">
                GET /api/users/&#123;userId&#125;/sessions
              </code>{' '}
              returns session summaries only, and no{' '}
              <code className="font-mono text-indigo-200">
                GET /api/sessions/&#123;sessionId&#125;/events
              </code>{' '}
              endpoint exists in this backend version.
            </p>
            <p className="text-slate-400">
              To preserve data integrity, no synthetic or placeholder events are generated here.
            </p>
          </div>
        </div>
      </section>
    </div>
  )
}
