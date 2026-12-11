import type { WorkoutSessionSummary } from '../types/api'

export interface WorkoutMeta {
  code: string
  label: string
  shortLabel: string
  description: string
  accentHex: string
  badgeClass: string
  dotClass: string
  borderClass: string
}

const WORKOUT_META_MAP: Record<string, WorkoutMeta> = {
  PUNCH: {
    code: 'PUNCH',
    label: 'XR Punch Training',
    shortLabel: 'Punch',
    description: 'High-tempo striking targets and combo chains in mixed reality.',
    accentHex: '#f43f5e',
    badgeClass: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
    dotClass: 'bg-rose-400',
    borderClass: 'border-rose-500/30',
  },
  REACH: {
    code: 'REACH',
    label: 'XR Reach Training',
    shortLabel: 'Reach',
    description: 'Spatial range-of-motion targets using XR hand/ray interaction.',
    accentHex: '#06b6d4',
    badgeClass: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30',
    dotClass: 'bg-cyan-400',
    borderClass: 'border-cyan-500/30',
  },
  REACTION: {
    code: 'REACTION',
    label: 'XR Reaction Challenge',
    shortLabel: 'Reaction',
    description: 'Speed and reflex trials measuring best and average response times.',
    accentHex: '#f59e0b',
    badgeClass: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
    dotClass: 'bg-amber-400',
    borderClass: 'border-amber-500/30',
  },
}

export function getWorkoutMeta(workoutType: string): WorkoutMeta {
  const normalized = workoutType.trim().toUpperCase()
  return (
    WORKOUT_META_MAP[normalized] ?? {
      code: normalized || 'UNKNOWN',
      label: normalized || 'Unknown Workout',
      shortLabel: normalized || 'Unknown',
      description: 'Recorded FitQuest MR workout module.',
      accentHex: '#818cf8',
      badgeClass: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30',
      dotClass: 'bg-indigo-400',
      borderClass: 'border-indigo-500/30',
    }
  )
}

export function formatDuration(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '0s'
  const rounded = Math.round(seconds)
  const hrs = Math.floor(rounded / 3600)
  const mins = Math.floor((rounded % 3600) / 60)
  const secs = rounded % 60
  if (hrs > 0) return `${hrs}h ${mins}m ${secs}s`
  if (mins > 0) return `${mins}m ${String(secs).padStart(2, '0')}s`
  return `${secs}s`
}

export function formatDateTime(iso: string | null | undefined): string {
  if (!iso) return 'Not recorded'
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return iso
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).format(date)
}

export function formatShortDateTime(iso: string | null | undefined): string {
  if (!iso) return '—'
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return iso
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date)
}

export function formatInputMode(inputMode: string | null | undefined): string {
  if (!inputMode) return 'Unknown'
  return inputMode
    .split('_')
    .filter(Boolean)
    .map((word) => (word === 'XR' ? 'XR' : word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()))
    .join(' ')
}

export function formatAccuracy(value: number | null | undefined): string {
  if (value === null || value === undefined || !Number.isFinite(value)) return '—'
  return `${value.toFixed(2)}%`
}

export function formatReactionMs(value: number | null | undefined): string {
  if (value === null || value === undefined || !Number.isFinite(value)) return 'Not recorded'
  return `${Number.isInteger(value) ? value : value.toFixed(2)} ms`
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat('en-US').format(value)
}

export function isValidUuid(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
    value.trim(),
  )
}

export function computeActualDurationMs(session: WorkoutSessionSummary): number | null {
  if (!session.endedAt) return null
  const start = new Date(session.startedAt).getTime()
  const end = new Date(session.endedAt).getTime()
  if (Number.isNaN(start) || Number.isNaN(end) || end < start) return null
  return end - start
}
