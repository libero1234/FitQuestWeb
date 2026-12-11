import { useCallback, useEffect, useState, type ReactNode } from 'react'
import { ApiClientError, DEFAULT_DEMO_USER, fitquestApi } from '../api/fitquestClient'
import type {
  ApiHealthResponse,
  ApiRootResponse,
  UserProfileResponse,
  WorkoutSessionSummary,
  WorkoutTypeStatistic,
} from '../types/api'
import { isValidUuid } from '../utils/formatters'
import { FitQuestContext } from './useFitQuest'

const CUSTOM_USER_STORAGE_KEY = 'fitquest_web_custom_user_id'

function extractErrorMessage(err: unknown): string {
  if (err instanceof ApiClientError) {
    return err.status ? `${err.message} (HTTP ${err.status})` : err.message
  }
  if (err instanceof Error) return err.message
  return 'Unexpected error while communicating with FitQuest API.'
}

export function FitQuestProvider({ children }: { children: ReactNode }) {
  const [rootInfo, setRootInfo] = useState<ApiRootResponse | null>(null)
  const [health, setHealth] = useState<ApiHealthResponse | null>(null)
  const [user, setUser] = useState<UserProfileResponse | null>(null)
  const [customUserId, setCustomUserId] = useState<string | null>(() => {
    const saved = window.localStorage.getItem(CUSTOM_USER_STORAGE_KEY)
    return saved && isValidUuid(saved) ? saved : null
  })
  const [sessions, setSessions] = useState<WorkoutSessionSummary[]>([])
  const [statistics, setStatistics] = useState<WorkoutTypeStatistic[]>([])
  const [loading, setLoading] = useState<boolean>(true)
  const [refreshing, setRefreshing] = useState<boolean>(false)
  const [apiOnline, setApiOnline] = useState<boolean>(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [healthErrorMessage, setHealthErrorMessage] = useState<string | null>(null)
  const [lastRefreshAt, setLastRefreshAt] = useState<string | null>(null)

  const fetchDashboardData = useCallback(async (targetCustomUserId: string | null) => {
    try {
      const [rootRes, healthRes] = await Promise.allSettled([
        fitquestApi.getRoot(),
        fitquestApi.getHealth(),
      ])

      if (rootRes.status === 'fulfilled') {
        setRootInfo(rootRes.value)
      } else {
        setRootInfo(null)
      }

      if (healthRes.status === 'fulfilled') {
        setHealth(healthRes.value)
        setHealthErrorMessage(null)
      } else {
        setHealth(null)
        setHealthErrorMessage(extractErrorMessage(healthRes.reason))
      }

      const reachability =
        rootRes.status === 'fulfilled' || healthRes.status === 'fulfilled'

      let resolvedUserId: string
      if (targetCustomUserId && isValidUuid(targetCustomUserId)) {
        resolvedUserId = targetCustomUserId.trim()
        setUser({
          userId: resolvedUserId,
          displayName: 'Custom User UUID',
        })
      } else {
        const demoProfile = await fitquestApi.ensureDemoUser(DEFAULT_DEMO_USER)
        setUser(demoProfile)
        resolvedUserId = demoProfile.userId
      }

      const [sessionsData, statsData] = await Promise.all([
        fitquestApi.getUserSessions(resolvedUserId),
        fitquestApi.getUserStatistics(resolvedUserId),
      ])

      setSessions(Array.isArray(sessionsData) ? sessionsData : [])
      setStatistics(Array.isArray(statsData) ? statsData : [])
      setApiOnline(reachability || true)
      setErrorMessage(null)
      setLastRefreshAt(new Date().toISOString())
    } catch (err) {
      setApiOnline(false)
      setErrorMessage(extractErrorMessage(err))
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [])

  useEffect(() => {
    let cancelled = false
    const run = async () => {
      if (!cancelled) {
        await fetchDashboardData(customUserId)
      }
    }
    void run()
    return () => {
      cancelled = true
    }
  }, [customUserId, fetchDashboardData])

  const refreshAll = useCallback(async () => {
    setRefreshing(true)
    await fetchDashboardData(customUserId)
  }, [customUserId, fetchDashboardData])

  const inspectUserId = useCallback(async (userId: string) => {
    const trimmed = userId.trim()
    if (!isValidUuid(trimmed)) {
      throw new Error('User ID must be a valid UUID (e.g. 634659b9-93d8-464a-9d1f-745e42ed532e).')
    }
    window.localStorage.setItem(CUSTOM_USER_STORAGE_KEY, trimmed)
    setRefreshing(true)
    setCustomUserId(trimmed)
  }, [])

  const resetToDemoUser = useCallback(async () => {
    window.localStorage.removeItem(CUSTOM_USER_STORAGE_KEY)
    setRefreshing(true)
    setCustomUserId(null)
  }, [])

  return (
    <FitQuestContext.Provider
      value={{
        rootInfo,
        health,
        user,
        activeUserId: user?.userId ?? customUserId,
        isCustomUser: Boolean(customUserId),
        sessions,
        statistics,
        loading,
        refreshing,
        apiOnline,
        errorMessage,
        healthErrorMessage,
        lastRefreshAt,
        refreshAll,
        inspectUserId,
        resetToDemoUser,
      }}
    >
      {children}
    </FitQuestContext.Provider>
  )
}
