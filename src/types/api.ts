export type WorkoutType = 'PUNCH' | 'REACH' | 'REACTION'

export type Difficulty = 'EASY' | 'NORMAL' | 'HARD'

export interface ApiRootResponse {
  application: string
  status: string
}

export interface ApiHealthResponse {
  status: string
  postgresqlConnected: boolean
  database: string
  requiredTablesFound: number
  schemaReady: boolean
}

export interface CreateUserRequest {
  displayName: string
  email?: string | null
}

export interface UserProfileResponse {
  userId: string
  displayName: string
}

export interface WorkoutSessionSummary {
  sessionId: string
  workoutType: string
  inputMode: string
  startedAt: string
  endedAt: string | null
  durationSeconds: number
  score: number
  hits: number
  misses: number
  maxCombo: number
  accuracy: number
  bestReactionMs: number | null
  avgReactionMs: number | null
  status: string
  isSimulated: boolean
  difficulty: string | null
}

export interface WorkoutTypeStatistic {
  workoutType: string
  totalSessions: number
  averageScore: number
  averageAccuracy: number
  totalHits: number
  totalMisses: number
}

export interface SaveWorkoutEventRequest {
  eventType: string
  targetName?: string | null
  handUsed?: 'LEFT' | 'RIGHT' | 'NONE' | null
  success: boolean
  reactionTimeMs?: number | null
  inputMode?: string | null
  eventDetails?: Record<string, unknown> | null
  occurredAt?: string | null
}

export interface SaveSessionRequest {
  sessionId: string
  userId: string
  workoutType: WorkoutType
  inputMode: string
  difficulty?: Difficulty | null
  startedAt: string
  endedAt: string
  durationSeconds: number
  score: number
  hits: number
  misses: number
  maxCombo: number
  accuracy: number
  bestReactionMs?: number | null
  avgReactionMs?: number | null
  isSimulated: boolean
  events?: SaveWorkoutEventRequest[] | null
}

export interface ProblemDetailsError {
  type?: string
  title?: string
  status?: number
  detail?: string
}

export interface ApiErrorBody {
  code?: string
  error?: string
  title?: string
  status?: number
}
