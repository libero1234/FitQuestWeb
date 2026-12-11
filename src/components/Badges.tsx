import { Cpu, Glasses, Sparkles } from 'lucide-react'
import { getWorkoutMeta } from '../utils/formatters'

export function WorkoutTypeBadge({
  workoutType,
  compact = false,
}: {
  workoutType: string
  compact?: boolean
}) {
  const meta = getWorkoutMeta(workoutType)
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${meta.badgeClass}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${meta.dotClass}`} />
      {compact ? meta.shortLabel : meta.label}
    </span>
  )
}

export function SimulatedBadge({ isSimulated }: { isSimulated: boolean }) {
  if (isSimulated) {
    return (
      <span
        title="Recorded in Unity simulation / keyboard or ray simulator"
        className="inline-flex items-center gap-1 rounded-md border border-violet-500/30 bg-violet-500/15 px-2 py-0.5 text-[11px] font-medium text-violet-300"
      >
        <Cpu className="h-3 w-3" />
        Simulated
      </span>
    )
  }

  return (
    <span
      title="Recorded from physical XR headset session"
      className="inline-flex items-center gap-1 rounded-md border border-emerald-500/30 bg-emerald-500/15 px-2 py-0.5 text-[11px] font-medium text-emerald-300"
    >
      <Glasses className="h-3 w-3" />
      Real XR
    </span>
  )
}

export function DifficultyBadge({ difficulty }: { difficulty: string | null }) {
  if (!difficulty) {
    return (
      <span className="inline-flex items-center rounded-md border border-slate-700/80 bg-slate-800/60 px-2 py-0.5 text-[11px] font-medium text-slate-400">
        Unspecified
      </span>
    )
  }

  const normalized = difficulty.toUpperCase()
  const style =
    normalized === 'HARD'
      ? 'border-rose-500/30 bg-rose-500/10 text-rose-300'
      : normalized === 'NORMAL'
        ? 'border-sky-500/30 bg-sky-500/10 text-sky-300'
        : 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-medium ${style}`}
    >
      <Sparkles className="h-2.5 w-2.5" />
      {normalized}
    </span>
  )
}
