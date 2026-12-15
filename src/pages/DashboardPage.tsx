import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import {
  Activity,
  ArrowRight,
  Clock,
  Crosshair,
  Flame,
  Target,
  Trophy,
} from 'lucide-react'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { SimulatedBadge, WorkoutTypeBadge } from '../components/Badges'
import {
  DashboardSkeleton,
  EmptyStateCard,
  OfflineApiCard,
} from '../components/StateFeedback'
import { useFitQuest } from '../context/useFitQuest'
import {
  formatAccuracy,
  formatDuration,
  formatInputMode,
  formatNumber,
  formatShortDateTime,
  getWorkoutMeta,
} from '../utils/formatters'

const WORKOUT_TYPES_ORDER = ['PUNCH', 'REACH', 'REACTION'] as const
const MAX_API_ATTEMPT_COUNT = 2_147_483_647

function isValidAttemptCount(value: number): boolean {
  return Number.isSafeInteger(value) && value >= 0 && value <= MAX_API_ATTEMPT_COUNT
}

function isValidAccuracy(value: number): boolean {
  return Number.isFinite(value) && value >= 0 && value <= 100
}

function addValidAttemptCount(total: number, value: number): number {
  if (!isValidAttemptCount(value)) return total
  const next = total + value
  return Number.isSafeInteger(next) ? next : total
}

export function DashboardPage() {
  const { sessions, statistics, loading, apiOnline, errorMessage, refreshAll, refreshing } =
    useFitQuest()

  const summary = useMemo(() => {
    const totalSessions = sessions.length
    const totalDurationSeconds = sessions.reduce((acc, s) => acc + s.durationSeconds, 0)
    const totalScore = sessions.reduce((acc, s) => acc + s.score, 0)
    const totalHits = sessions.reduce((acc, s) => addValidAttemptCount(acc, s.hits), 0)
    const totalMisses = sessions.reduce((acc, s) => addValidAttemptCount(acc, s.misses), 0)
    const validAccuracySessions = sessions.filter((s) => isValidAccuracy(s.accuracy))
    // Mean of the accuracy recorded on each session: every valid session counts equally.
    const avgSessionAccuracy =
      validAccuracySessions.length > 0
        ? validAccuracySessions.reduce((acc, s) => acc + s.accuracy, 0) /
          validAccuracySessions.length
        : null
    // Pooled accuracy across valid attempts: hits / (hits + misses). Null when no attempts exist.
    const totalAttempts = totalHits + totalMisses
    const overallHitAccuracy =
      Number.isSafeInteger(totalAttempts) && totalAttempts > 0
        ? (totalHits / totalAttempts) * 100
        : null
    const bestScore =
      totalSessions > 0 ? Math.max(...sessions.map((s) => s.score)) : 0
    const simulatedCount = sessions.filter((s) => s.isSimulated).length
    const realCount = totalSessions - simulatedCount

    return {
      totalSessions,
      totalDurationSeconds,
      totalScore,
      totalHits,
      totalMisses,
      totalAttempts,
      avgSessionAccuracy,
      overallHitAccuracy,
      bestScore,
      simulatedCount,
      realCount,
    }
  }, [sessions])

  const progressData = useMemo(() => {
    return [...sessions]
      .sort((a, b) => new Date(a.startedAt).getTime() - new Date(b.startedAt).getTime())
      .map((session, index) => ({
        index: index + 1,
        label: `#${index + 1} · ${getWorkoutMeta(session.workoutType).shortLabel}`,
        dateLabel: formatShortDateTime(session.startedAt),
        accuracy: Number(session.accuracy.toFixed(2)),
        score: session.score,
        hits: session.hits,
        misses: session.misses,
        workoutType: session.workoutType,
        isSimulated: session.isSimulated,
        sessionId: session.sessionId,
      }))
  }, [sessions])

  const distributionData = useMemo(() => {
    const statsByType = new Map(
      statistics.map((stat) => [stat.workoutType.toUpperCase(), stat]),
    )
    const extraTypes = statistics
      .map((s) => s.workoutType.toUpperCase())
      .filter((t) => !WORKOUT_TYPES_ORDER.includes(t as (typeof WORKOUT_TYPES_ORDER)[number]))

    const orderedKeys = [...WORKOUT_TYPES_ORDER, ...extraTypes]

    return orderedKeys.map((type) => {
      const stat = statsByType.get(type)
      const meta = getWorkoutMeta(type)
      return {
        type,
        label: meta.label,
        shortLabel: meta.shortLabel,
        accentHex: meta.accentHex,
        totalSessions: stat?.totalSessions ?? 0,
        averageAccuracy: stat?.averageAccuracy ?? 0,
        averageScore: stat?.averageScore ?? 0,
        totalHits: stat?.totalHits ?? 0,
        totalMisses: stat?.totalMisses ?? 0,
      }
    })
  }, [statistics])

  const recentSessions = useMemo(() => sessions.slice(0, 5), [sessions])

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

  if (sessions.length === 0) {
    return (
      <EmptyStateCard
        title="No Workout Sessions Recorded Yet"
        description="The FitQuest API and PostgreSQL database are connected, but this user profile has no completed workout sessions yet. Complete a workout in Unity (or simulated mode) to populate analytics."
        action={
          <Link
            to="/status"
            className="inline-flex items-center gap-2 rounded-xl border border-cyan-500/30 bg-cyan-500/15 px-4 py-2 text-sm font-medium text-cyan-200 transition hover:bg-cyan-500/25"
          >
            Inspect System Status
            <ArrowRight className="h-4 w-4" />
          </Link>
        }
      />
    )
  }

  return (
    <div className="space-y-6">
      {/* Data Origin Summary Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-800/80 bg-slate-900/50 px-4 py-3 text-xs text-slate-300">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-medium text-slate-200">Session Source Breakdown:</span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-emerald-300 tabular-nums">
            {summary.realCount} Real XR
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-violet-500/30 bg-violet-500/10 px-2.5 py-0.5 text-violet-300 tabular-nums">
            {summary.simulatedCount} Simulated
          </span>
        </div>
        <span className="text-slate-400">
          Metrics computed directly from live PostgreSQL records
        </span>
      </div>

      {/* KPI Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-5">
        <div className="rounded-2xl border border-slate-800/80 bg-slate-900/70 p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium tracking-wide text-slate-400 uppercase">
              Total Sessions
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-cyan-500/15 text-cyan-400">
              <Activity className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-3 text-3xl font-bold tracking-tight text-white tabular-nums">
            {formatNumber(summary.totalSessions)}
          </div>
          <div className="mt-2 text-xs text-slate-400 tabular-nums">
            {summary.realCount} headset XR · {summary.simulatedCount} simulated
          </div>
        </div>

        <div className="rounded-2xl border border-slate-800/80 bg-slate-900/70 p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium tracking-wide text-slate-400 uppercase">
              Total Training Time
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-500/15 text-indigo-400">
              <Clock className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-3 text-3xl font-bold tracking-tight text-white tabular-nums">
            {formatDuration(summary.totalDurationSeconds)}
          </div>
          <div className="mt-2 text-xs text-slate-400 tabular-nums">
            Avg{' '}
            {formatDuration(
              summary.totalSessions > 0
                ? Math.round(summary.totalDurationSeconds / summary.totalSessions)
                : 0,
            )}{' '}
            per session
          </div>
        </div>

        <div className="rounded-2xl border border-slate-800/80 bg-slate-900/70 p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span
              className="text-xs font-medium tracking-wide text-slate-400 uppercase"
              title="Mean of the accuracy recorded for each session. Every session counts equally."
            >
              Average Session Accuracy
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
              <Crosshair className="h-4 w-4" aria-hidden="true" />
            </span>
          </div>
          <div className="mt-3 text-3xl font-bold tracking-tight text-white tabular-nums">
            {formatAccuracy(summary.avgSessionAccuracy)}
          </div>
          <div className="mt-2 text-xs text-slate-400 tabular-nums">
            Mean of per-session accuracy · {formatNumber(summary.totalSessions)}{' '}
            {summary.totalSessions === 1 ? 'session' : 'sessions'}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-800/80 bg-slate-900/70 p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span
              className="text-xs font-medium tracking-wide text-slate-400 uppercase"
              title="Total hits ÷ (total hits + total misses) × 100 across all sessions."
            >
              Overall Hit Accuracy
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-500/15 text-teal-400">
              <Target className="h-4 w-4" aria-hidden="true" />
            </span>
          </div>
          <div className="mt-3 text-3xl font-bold tracking-tight text-white tabular-nums">
            {formatAccuracy(summary.overallHitAccuracy)}
          </div>
          <div className="mt-2 text-xs text-slate-400 tabular-nums">
            {summary.totalAttempts > 0
              ? `${formatNumber(summary.totalHits)} hits · ${formatNumber(summary.totalMisses)} misses · hits ÷ (hits + misses)`
              : 'No hits or misses recorded yet'}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-800/80 bg-slate-900/70 p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium tracking-wide text-slate-400 uppercase">
              Total Score
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500/15 text-amber-400">
              <Trophy className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-3 text-3xl font-bold tracking-tight text-white tabular-nums">
            {formatNumber(summary.totalScore)}
          </div>
          <div className="mt-2 text-xs text-slate-400 tabular-nums">
            Best session: {formatNumber(summary.bestScore)} pts
          </div>
        </div>
      </section>

      {/* Progress & Distribution Charts */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Accuracy & Score Progress Chart */}
        <div className="rounded-2xl border border-slate-800/80 bg-slate-900/70 p-5 lg:col-span-2">
          <div className="mb-4 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-base font-semibold text-white">
                Accuracy &amp; Score Progression
              </h2>
              <p className="text-xs text-slate-400">
                Chronological trend across {sessions.length} recorded workout sessions
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                Accuracy (%)
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-cyan-400" />
                Score (pts)
              </span>
            </div>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={progressData} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
                <defs>
                  <linearGradient id="accuracyGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
                  </linearGradient>
                  <linearGradient id="scoreGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#06b6d4" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis
                  dataKey="label"
                  stroke="#64748b"
                  tick={{ fill: '#94a3b8', fontSize: 11 }}
                  tickLine={false}
                />
                <YAxis
                  yAxisId="left"
                  domain={[0, 100]}
                  stroke="#64748b"
                  tick={{ fill: '#94a3b8', fontSize: 11 }}
                  tickLine={false}
                  unit="%"
                />
                <YAxis
                  yAxisId="right"
                  orientation="right"
                  stroke="#64748b"
                  tick={{ fill: '#94a3b8', fontSize: 11 }}
                  tickLine={false}
                />
                <Tooltip
                  content={({ active, payload }) => {
                    if (!active || !payload?.length) return null
                    const row = payload[0].payload as (typeof progressData)[number]
                    const meta = getWorkoutMeta(row.workoutType)
                    return (
                      <div className="rounded-xl border border-slate-700 bg-slate-950/95 p-3 text-xs shadow-xl">
                        <div className="font-semibold text-white">{meta.label}</div>
                        <div className="mt-0.5 text-slate-400">{row.dateLabel}</div>
                        <div className="mt-2 space-y-1 tabular-nums">
                          <div className="flex justify-between gap-4">
                            <span className="text-slate-400">Accuracy:</span>
                            <span className="font-medium text-emerald-300">{row.accuracy}%</span>
                          </div>
                          <div className="flex justify-between gap-4">
                            <span className="text-slate-400">Score:</span>
                            <span className="font-medium text-cyan-300">{row.score}</span>
                          </div>
                          <div className="flex justify-between gap-4">
                            <span className="text-slate-400">Hits / Misses:</span>
                            <span className="text-slate-200">
                              {row.hits} / {row.misses}
                            </span>
                          </div>
                          <div className="pt-1 text-[11px] text-violet-300">
                            {row.isSimulated ? 'Simulated Session' : 'Real XR Session'}
                          </div>
                        </div>
                      </div>
                    )
                  }}
                />
                <Area
                  yAxisId="left"
                  type="monotone"
                  dataKey="accuracy"
                  stroke="#10b981"
                  strokeWidth={2}
                  fill="url(#accuracyGrad)"
                />
                <Area
                  yAxisId="right"
                  type="monotone"
                  dataKey="score"
                  stroke="#06b6d4"
                  strokeWidth={2}
                  fill="url(#scoreGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Workout Distribution by Type */}
        <div className="rounded-2xl border border-slate-800/80 bg-slate-900/70 p-5">
          <div className="mb-4">
            <h2 className="text-base font-semibold text-white">Workout Distribution</h2>
            <p className="text-xs text-slate-400">
              Sessions &amp; statistics by workout module
            </p>
          </div>

          <div className="h-44 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={distributionData}
                margin={{ top: 8, right: 8, left: -20, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                <XAxis
                  dataKey="shortLabel"
                  stroke="#64748b"
                  tick={{ fill: '#94a3b8', fontSize: 11 }}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  stroke="#64748b"
                  tick={{ fill: '#94a3b8', fontSize: 11 }}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: 'rgba(148, 163, 184, 0.08)' }}
                  content={({ active, payload }) => {
                    if (!active || !payload?.length) return null
                    const item = payload[0].payload as (typeof distributionData)[number]
                    return (
                      <div className="rounded-xl border border-slate-700 bg-slate-950/95 p-3 text-xs shadow-xl">
                        <div className="font-semibold text-white">{item.label}</div>
                        <div className="mt-1.5 space-y-1 tabular-nums">
                          <div className="flex justify-between gap-4">
                            <span className="text-slate-400">Sessions:</span>
                            <span className="font-medium text-white">{item.totalSessions}</span>
                          </div>
                          <div className="flex justify-between gap-4">
                            <span className="text-slate-400">Avg Accuracy:</span>
                            <span className="text-emerald-300">
                              {formatAccuracy(item.averageAccuracy)}
                            </span>
                          </div>
                          <div className="flex justify-between gap-4">
                            <span className="text-slate-400">Avg Score:</span>
                            <span className="text-cyan-300">{item.averageScore.toFixed(2)}</span>
                          </div>
                        </div>
                      </div>
                    )
                  }}
                />
                <Bar dataKey="totalSessions" radius={[8, 8, 0, 0]} maxBarSize={48}>
                  {distributionData.map((entry) => (
                    <Cell key={entry.type} fill={entry.accentHex} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-4 space-y-2.5">
            {distributionData.map((item) => (
              <div
                key={item.type}
                className="flex items-center justify-between rounded-xl border border-slate-800/80 bg-slate-950/40 px-3 py-2 text-xs"
              >
                <div className="flex items-center gap-2">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: item.accentHex }}
                  />
                  <span className="font-medium text-slate-200">{item.label}</span>
                </div>
                <div className="text-right tabular-nums">
                  <span className="font-semibold text-white">{item.totalSessions}</span>
                  <span className="ml-2 text-slate-400">
                    ({item.totalSessions > 0 ? `${item.averageAccuracy.toFixed(1)}%` : '0%'})
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Module Breakdown from /statistics */}
      <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {distributionData.map((item) => {
          const meta = getWorkoutMeta(item.type)
          return (
            <div
              key={item.type}
              className={`rounded-2xl border bg-slate-900/60 p-5 ${meta.borderClass}`}
            >
              <div className="flex items-center justify-between gap-2">
                <WorkoutTypeBadge workoutType={item.type} />
                <span className="text-xs font-semibold text-slate-300 tabular-nums">
                  {item.totalSessions} {item.totalSessions === 1 ? 'session' : 'sessions'}
                </span>
              </div>
              <p className="mt-2.5 text-xs text-slate-400">{meta.description}</p>
              <div className="mt-4 grid grid-cols-3 gap-2 border-t border-slate-800/80 pt-3 text-xs tabular-nums">
                <div>
                  <div className="text-slate-500">Avg Score</div>
                  <div className="mt-0.5 font-semibold text-white">
                    {item.averageScore.toFixed(1)}
                  </div>
                </div>
                <div>
                  <div className="text-slate-500">Avg Acc</div>
                  <div className="mt-0.5 font-semibold text-emerald-300">
                    {item.averageAccuracy.toFixed(1)}%
                  </div>
                </div>
                <div>
                  <div className="text-slate-500">Hits / Miss</div>
                  <div className="mt-0.5 font-semibold text-slate-200">
                    {item.totalHits}/{item.totalMisses}
                  </div>
                </div>
              </div>
            </div>
          )
        })}
      </section>

      {/* Recent Workout Sessions */}
      <section className="rounded-2xl border border-slate-800/80 bg-slate-900/70 p-5">
        <div className="mb-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <Flame className="h-4 w-4 text-cyan-400" />
            <div>
              <h2 className="text-base font-semibold text-white">Recent Workout Sessions</h2>
              <p className="text-xs text-slate-400">
                Latest completed runs ordered by start timestamp
              </p>
            </div>
          </div>
          <Link
            to="/history"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700/80 bg-slate-950/60 px-3 py-1.5 text-xs font-medium text-cyan-300 transition hover:border-cyan-500/40 hover:bg-slate-800"
          >
            View All History
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-800 text-xs font-medium text-slate-400">
                <th className="pb-3 pr-4">Workout</th>
                <th className="pb-3 pr-4">Started</th>
                <th className="pb-3 pr-4">Origin</th>
                <th className="pb-3 pr-4 text-right">Duration</th>
                <th className="pb-3 pr-4 text-right">Score</th>
                <th className="pb-3 pr-4 text-right">Hits / Misses</th>
                <th className="pb-3 text-right">Accuracy</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {recentSessions.map((session) => (
                <tr
                  key={session.sessionId}
                  className="group transition hover:bg-slate-800/35"
                >
                  <td className="py-3.5 pr-4">
                    <Link
                      to={`/sessions/${session.sessionId}`}
                      className="inline-flex flex-col gap-1"
                    >
                      <WorkoutTypeBadge workoutType={session.workoutType} />
                      <span className="text-[11px] text-slate-500 group-hover:text-slate-300">
                        {formatInputMode(session.inputMode)}
                      </span>
                    </Link>
                  </td>
                  <td className="py-3.5 pr-4 text-xs text-slate-300 tabular-nums">
                    <Link to={`/sessions/${session.sessionId}`} className="block">
                      {formatShortDateTime(session.startedAt)}
                    </Link>
                  </td>
                  <td className="py-3.5 pr-4">
                    <SimulatedBadge isSimulated={session.isSimulated} />
                  </td>
                  <td className="py-3.5 pr-4 text-right text-xs text-slate-300 tabular-nums">
                    {formatDuration(session.durationSeconds)}
                  </td>
                  <td className="py-3.5 pr-4 text-right font-semibold text-white tabular-nums">
                    {formatNumber(session.score)}
                  </td>
                  <td className="py-3.5 pr-4 text-right text-xs text-slate-300 tabular-nums">
                    <span className="text-emerald-300">{session.hits}</span>
                    <span className="mx-1 text-slate-600">/</span>
                    <span className="text-rose-300">{session.misses}</span>
                  </td>
                  <td className="py-3.5 text-right font-medium text-emerald-300 tabular-nums">
                    <Link
                      to={`/sessions/${session.sessionId}`}
                      className="inline-flex items-center gap-1.5"
                    >
                      {formatAccuracy(session.accuracy)}
                      <ArrowRight className="h-3.5 w-3.5 text-slate-500 transition group-hover:translate-x-0.5 group-hover:text-cyan-400" />
                    </Link>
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
