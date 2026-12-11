import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Filter, Search, SlidersHorizontal, X } from 'lucide-react'
import { DifficultyBadge, SimulatedBadge, WorkoutTypeBadge } from '../components/Badges'
import {
  DashboardSkeleton,
  EmptyStateCard,
  OfflineApiCard,
} from '../components/StateFeedback'
import { useFitQuest } from '../context/useFitQuest'
import {
  formatAccuracy,
  formatDateTime,
  formatDuration,
  formatInputMode,
  formatNumber,
} from '../utils/formatters'

type TypeFilter = 'ALL' | 'PUNCH' | 'REACH' | 'REACTION'
type OriginFilter = 'ALL' | 'REAL' | 'SIMULATED'
type SortOption = 'NEWEST' | 'OLDEST' | 'SCORE_DESC' | 'ACCURACY_DESC' | 'DURATION_DESC'

const TYPE_FILTERS: { value: TypeFilter; label: string }[] = [
  { value: 'ALL', label: 'All Workouts' },
  { value: 'PUNCH', label: 'Punch' },
  { value: 'REACH', label: 'Reach' },
  { value: 'REACTION', label: 'Reaction' },
]

export function HistoryPage() {
  const { sessions, loading, apiOnline, errorMessage, refreshAll, refreshing } = useFitQuest()
  const [searchQuery, setSearchQuery] = useState('')
  const [typeFilter, setTypeFilter] = useState<TypeFilter>('ALL')
  const [originFilter, setOriginFilter] = useState<OriginFilter>('ALL')
  const [sortBy, setSortBy] = useState<SortOption>('NEWEST')

  const typeCounts = useMemo(() => {
    const counts: Record<TypeFilter, number> = {
      ALL: sessions.length,
      PUNCH: 0,
      REACH: 0,
      REACTION: 0,
    }
    for (const session of sessions) {
      const upper = session.workoutType.toUpperCase()
      if (upper === 'PUNCH' || upper === 'REACH' || upper === 'REACTION') {
        counts[upper] += 1
      }
    }
    return counts
  }, [sessions])

  const filteredSessions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()

    const list = sessions.filter((session) => {
      if (typeFilter !== 'ALL' && session.workoutType.toUpperCase() !== typeFilter) {
        return false
      }
      if (originFilter === 'REAL' && session.isSimulated) return false
      if (originFilter === 'SIMULATED' && !session.isSimulated) return false

      if (!q) return true
      const haystack = [
        session.sessionId,
        session.workoutType,
        session.inputMode,
        formatInputMode(session.inputMode),
        session.difficulty ?? '',
        session.status,
      ]
        .join(' ')
        .toLowerCase()
      return haystack.includes(q)
    })

    return [...list].sort((a, b) => {
      switch (sortBy) {
        case 'OLDEST':
          return new Date(a.startedAt).getTime() - new Date(b.startedAt).getTime()
        case 'SCORE_DESC':
          return b.score - a.score
        case 'ACCURACY_DESC':
          return b.accuracy - a.accuracy
        case 'DURATION_DESC':
          return b.durationSeconds - a.durationSeconds
        case 'NEWEST':
        default:
          return new Date(b.startedAt).getTime() - new Date(a.startedAt).getTime()
      }
    })
  }, [sessions, searchQuery, typeFilter, originFilter, sortBy])

  const hasActiveFilters =
    searchQuery.trim().length > 0 || typeFilter !== 'ALL' || originFilter !== 'ALL'

  const clearFilters = () => {
    setSearchQuery('')
    setTypeFilter('ALL')
    setOriginFilter('ALL')
    setSortBy('NEWEST')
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

  return (
    <div className="space-y-6">
      {/* Search & Filter Controls */}
      <section className="rounded-2xl border border-slate-800/80 bg-slate-900/70 p-4 sm:p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          {/* Workout Type Filter Pills */}
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter by workout type">
            {TYPE_FILTERS.map((item) => {
              const active = typeFilter === item.value
              return (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => setTypeFilter(item.value)}
                  className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-medium transition ${
                    active
                      ? 'border-cyan-500/40 bg-cyan-500/15 text-cyan-200'
                      : 'border-slate-800 bg-slate-950/60 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                  }`}
                >
                  <span>{item.label}</span>
                  <span
                    className={`rounded-md px-1.5 py-0.5 text-[11px] tabular-nums ${
                      active ? 'bg-cyan-500/20 text-cyan-100' : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    {typeCounts[item.value]}
                  </span>
                </button>
              )
            })}
          </div>

          {/* Search, Origin, Sort */}
          <div className="flex w-full flex-col gap-3 sm:flex-row sm:items-center lg:w-auto">
            <div className="relative w-full min-w-0 flex-1 sm:min-w-[220px]">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search UUID, mode, difficulty..."
                aria-label="Search workout sessions"
                className="w-full rounded-xl border border-slate-800 bg-slate-950/80 py-2 pr-8 pl-9 text-xs text-slate-100 placeholder-slate-500 transition focus:border-cyan-500/50 focus:outline-none"
              />
              {searchQuery ? (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute top-1/2 right-2.5 -translate-y-1/2 text-slate-500 hover:text-slate-300"
                  aria-label="Clear search"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              ) : null}
            </div>

            <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center">
              <div className="relative min-w-0">
                <Filter className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
                <select
                  value={originFilter}
                  onChange={(e) => setOriginFilter(e.target.value as OriginFilter)}
                  aria-label="Filter by session origin"
                  className="w-full rounded-xl border border-slate-800 bg-slate-950/80 py-2 pr-7 pl-8 text-xs text-slate-200 focus:border-cyan-500/50 focus:outline-none sm:w-auto"
                >
                  <option value="ALL">All Origins</option>
                  <option value="REAL">Real XR Only</option>
                  <option value="SIMULATED">Simulated Only</option>
                </select>
              </div>

              <div className="relative min-w-0">
                <SlidersHorizontal className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  aria-label="Sort sessions"
                  className="w-full rounded-xl border border-slate-800 bg-slate-950/80 py-2 pr-7 pl-8 text-xs text-slate-200 focus:border-cyan-500/50 focus:outline-none sm:w-auto"
                >
                  <option value="NEWEST">Newest First</option>
                  <option value="OLDEST">Oldest First</option>
                  <option value="SCORE_DESC">Highest Score</option>
                  <option value="ACCURACY_DESC">Highest Accuracy</option>
                  <option value="DURATION_DESC">Longest Duration</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/70 pt-3 text-xs text-slate-400">
          <span className="tabular-nums">
            Showing <strong className="text-slate-200">{filteredSessions.length}</strong> of{' '}
            <strong className="text-slate-200">{sessions.length}</strong> recorded sessions
          </span>
          {hasActiveFilters ? (
            <button
              type="button"
              onClick={clearFilters}
              className="text-cyan-300 hover:text-cyan-200 hover:underline"
            >
              Reset filters
            </button>
          ) : null}
        </div>
      </section>

      {/* Empty States */}
      {sessions.length === 0 ? (
        <EmptyStateCard
          title="No Workout Sessions Found"
          description="No completed sessions are stored for this user yet."
        />
      ) : filteredSessions.length === 0 ? (
        <EmptyStateCard
          title="No Matching Sessions"
          description="No recorded workout sessions matched your current search or filter criteria."
          action={
            <button
              type="button"
              onClick={clearFilters}
              className="rounded-xl border border-cyan-500/30 bg-cyan-500/15 px-4 py-2 text-xs font-medium text-cyan-200 hover:bg-cyan-500/25"
            >
              Clear All Filters
            </button>
          }
        />
      ) : (
        <>
          {/* Desktop Table */}
          <section className="hidden overflow-hidden rounded-2xl border border-slate-800/80 bg-slate-900/70 md:block">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-800 bg-slate-950/50 text-xs font-medium text-slate-400">
                    <th className="px-5 py-3.5">Workout Type</th>
                    <th className="px-4 py-3.5">Date &amp; Time</th>
                    <th className="px-4 py-3.5 text-right">Duration</th>
                    <th className="px-4 py-3.5 text-right">Score</th>
                    <th className="px-4 py-3.5 text-right">Hits</th>
                    <th className="px-4 py-3.5 text-right">Misses</th>
                    <th className="px-4 py-3.5 text-right">Accuracy</th>
                    <th className="px-4 py-3.5">Status</th>
                    <th className="px-5 py-3.5 text-right">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70">
                  {filteredSessions.map((session) => (
                    <tr
                      key={session.sessionId}
                      className="group transition hover:bg-slate-800/35"
                    >
                      <td className="px-5 py-4">
                        <div className="flex flex-col items-start gap-1.5">
                          <WorkoutTypeBadge workoutType={session.workoutType} />
                          <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-400">
                            <span>{formatInputMode(session.inputMode)}</span>
                            <span>·</span>
                            <DifficultyBadge difficulty={session.difficulty} />
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4 text-xs text-slate-300 tabular-nums">
                        <div>{formatDateTime(session.startedAt)}</div>
                        <div className="mt-0.5 font-mono text-[10px] text-slate-500">
                          {session.sessionId.slice(0, 8)}...
                        </div>
                      </td>
                      <td className="px-4 py-4 text-right text-xs font-medium text-slate-200 tabular-nums">
                        {formatDuration(session.durationSeconds)}
                      </td>
                      <td className="px-4 py-4 text-right font-semibold text-white tabular-nums">
                        {formatNumber(session.score)}
                      </td>
                      <td className="px-4 py-4 text-right font-medium text-emerald-300 tabular-nums">
                        {formatNumber(session.hits)}
                      </td>
                      <td className="px-4 py-4 text-right font-medium text-rose-300 tabular-nums">
                        {formatNumber(session.misses)}
                      </td>
                      <td className="px-4 py-4 text-right font-semibold text-emerald-300 tabular-nums">
                        {formatAccuracy(session.accuracy)}
                      </td>
                      <td className="px-4 py-4">
                        <SimulatedBadge isSimulated={session.isSimulated} />
                      </td>
                      <td className="px-5 py-4 text-right">
                        <Link
                          to={`/sessions/${session.sessionId}`}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-700/80 bg-slate-950/70 px-2.5 py-1.5 text-xs font-medium text-slate-200 transition group-hover:border-cyan-500/40 group-hover:text-cyan-300"
                        >
                          Inspect
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Mobile Card List */}
          <section className="space-y-3 md:hidden">
            {filteredSessions.map((session) => (
              <Link
                key={session.sessionId}
                to={`/sessions/${session.sessionId}`}
                className="block rounded-2xl border border-slate-800/80 bg-slate-900/70 p-4 transition hover:border-cyan-500/40"
              >
                <div className="flex items-start justify-between gap-2">
                  <WorkoutTypeBadge workoutType={session.workoutType} />
                  <SimulatedBadge isSimulated={session.isSimulated} />
                </div>
                <div className="mt-2.5 text-xs text-slate-400 tabular-nums">
                  {formatDateTime(session.startedAt)}
                </div>
                <div className="mt-3 grid grid-cols-4 gap-2 border-t border-slate-800/80 pt-3 text-xs tabular-nums">
                  <div>
                    <div className="text-slate-500">Duration</div>
                    <div className="mt-0.5 font-medium text-slate-200">
                      {formatDuration(session.durationSeconds)}
                    </div>
                  </div>
                  <div>
                    <div className="text-slate-500">Score</div>
                    <div className="mt-0.5 font-semibold text-white">{session.score}</div>
                  </div>
                  <div>
                    <div className="text-slate-500">Hit/Miss</div>
                    <div className="mt-0.5 font-medium text-slate-200">
                      {session.hits}/{session.misses}
                    </div>
                  </div>
                  <div>
                    <div className="text-slate-500">Accuracy</div>
                    <div className="mt-0.5 font-semibold text-emerald-300">
                      {formatAccuracy(session.accuracy)}
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </section>
        </>
      )}
    </div>
  )
}
