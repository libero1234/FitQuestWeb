import { createContext, useContext } from 'react'
import type {
  ApiHealthResponse,
  ApiRootResponse,
  UserProfileResponse,
  WorkoutSessionSummary,
  WorkoutTypeStatistic,
} from '../types/api'

export interface FitQuestContextValue {
  rootInfo: ApiRootResponse | null
  health: ApiHealthResponse | null
  user: UserProfileResponse | null
  activeUserId: string | null
  isCustomUser: boolean
  sessions: WorkoutSessionSummary[]
  statistics: WorkoutTypeStatistic[]
  loading: boolean
  refreshing: boolean
  apiOnline: boolean
  errorMessage: string | null
  healthErrorMessage: string | null
  lastRefreshAt: string | null
  refreshAll: () => Promise<void>
  inspectUserId: (userId: string) => Promise<void>
  resetToDemoUser: () => Promise<void>
}

export const FitQuestContext = createContext<FitQuestContextValue | undefined>(undefined)

export function useFitQuest(): FitQuestContextValue {
  const ctx = useContext(FitQuestContext)
  if (!ctx) {
    throw new Error('useFitQuest must be used within a FitQuestProvider')
  }
  return ctx
}
