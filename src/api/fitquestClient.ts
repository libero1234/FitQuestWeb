import type {
  ApiErrorBody,
  ApiHealthResponse,
  ApiRootResponse,
  CreateUserRequest,
  UserProfileResponse,
  WorkoutSessionSummary,
  WorkoutTypeStatistic,
} from '../types/api'

const RAW_BASE_URL = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.trim() || 'http://localhost:5050'
export const API_BASE_URL = RAW_BASE_URL.replace(/\/+$/, '')

export const DEFAULT_DEMO_USER: CreateUserRequest = {
  displayName:
    (import.meta.env.VITE_DEMO_DISPLAY_NAME as string | undefined)?.trim() || 'FitQuest Demo',
  email:
    (import.meta.env.VITE_DEMO_EMAIL as string | undefined)?.trim() || 'demo@fitquest.invalid',
}

export type ApiErrorKind = 'network' | 'timeout' | 'http' | 'parse'

export class ApiClientError extends Error {
  readonly kind: ApiErrorKind
  readonly status?: number
  readonly code?: string
  readonly endpoint: string

  constructor(
    message: string,
    options: { kind: ApiErrorKind; status?: number; code?: string; endpoint: string },
  ) {
    super(message)
    this.name = 'ApiClientError'
    this.kind = options.kind
    this.status = options.status
    this.code = options.code
    this.endpoint = options.endpoint
  }
}

const DEFAULT_TIMEOUT_MS = 8000

async function requestJson<T>(
  path: string,
  init?: { method?: 'GET' | 'POST'; body?: unknown; timeoutMs?: number },
): Promise<T> {
  const endpoint = `${API_BASE_URL}${path}`
  const method = init?.method ?? 'GET'
  const timeoutMs = init?.timeoutMs ?? DEFAULT_TIMEOUT_MS

  const controller = new AbortController()
  const timer = window.setTimeout(() => controller.abort(), timeoutMs)

  // Match backend CORS policy: only Content-Type and Accept headers are allowed.
  const headers: Record<string, string> = {
    Accept: 'application/json',
  }
  if (method === 'POST') {
    headers['Content-Type'] = 'application/json'
  }

  let response: Response
  try {
    response = await fetch(endpoint, {
      method,
      headers,
      body: init?.body !== undefined ? JSON.stringify(init.body) : undefined,
      signal: controller.signal,
    })
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new ApiClientError(
        `Request timed out after ${timeoutMs / 1000}s while contacting ${API_BASE_URL}`,
        { kind: 'timeout', endpoint },
      )
    }
    throw new ApiClientError(
      `Unable to reach FitQuest API at ${API_BASE_URL}. Verify the ASP.NET Core backend is running.`,
      { kind: 'network', endpoint },
    )
  } finally {
    window.clearTimeout(timer)
  }

  const rawText = await response.text()
  let parsed: unknown = null
  if (rawText.length > 0) {
    try {
      parsed = JSON.parse(rawText)
    } catch {
      if (response.ok) {
        throw new ApiClientError(`Invalid JSON received from ${path}`, {
          kind: 'parse',
          status: response.status,
          endpoint,
        })
      }
    }
  }

  if (!response.ok) {
    const errBody = (parsed && typeof parsed === 'object' ? parsed : {}) as ApiErrorBody
    const detail =
      errBody.error || errBody.title || response.statusText || `HTTP ${response.status}`
    throw new ApiClientError(detail, {
      kind: 'http',
      status: response.status,
      code: errBody.code,
      endpoint,
    })
  }

  return parsed as T
}

export const fitquestApi = {
  getRoot: () => requestJson<ApiRootResponse>('/'),
  getHealth: () => requestJson<ApiHealthResponse>('/health'),
  getApiHealth: () => requestJson<ApiHealthResponse>('/api/health'),
  ensureDemoUser: (payload: CreateUserRequest = DEFAULT_DEMO_USER) =>
    requestJson<UserProfileResponse>('/api/users', {
      method: 'POST',
      body: payload,
    }),
  getUserSessions: (userId: string) =>
    requestJson<WorkoutSessionSummary[]>(`/api/users/${encodeURIComponent(userId)}/sessions`),
  getUserStatistics: (userId: string) =>
    requestJson<WorkoutTypeStatistic[]>(`/api/users/${encodeURIComponent(userId)}/statistics`),
}
