export interface SessionUser {
  playerId: string
  displayName: string
  email: string
  liquid?: number
}

export interface AuthMeResponse {
  user: SessionUser | null
}

export interface DailyClaimApiResult {
  ok: boolean
  claimed: boolean
  alreadyClaimed?: boolean
  nextClaimAt: string
  balance?: number
  error?: string
}
