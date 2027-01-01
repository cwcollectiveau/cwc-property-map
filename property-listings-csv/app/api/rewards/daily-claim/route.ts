import { NextResponse } from 'next/server'
import { authErrorResponse, claimDailyBonus, getSessionUser } from '@/lib/auth-server'

export const runtime = 'nodejs'

export async function POST(request: Request) {
  try {
    const session = await getSessionUser()
    if (!session) {
      return NextResponse.json(
        { ok: false, claimed: false, error: 'Sign in to claim your daily C$1.' },
        { status: 401 },
      )
    }

    const body = (await request.json().catch(() => null)) as Record<string, unknown> | null
    const requestedPlayerId = typeof body?.playerId === 'string' ? body.playerId.trim() : ''
    if (!requestedPlayerId || requestedPlayerId.toUpperCase() !== session.playerId.toUpperCase()) {
      return NextResponse.json(
        { ok: false, claimed: false, error: 'You can only claim the daily bonus for your own account.' },
        { status: 403 },
      )
    }

    const result = await claimDailyBonus(session.playerId)
    return NextResponse.json(result, { status: 200, headers: { 'Cache-Control': 'no-store' } })
  } catch (error) {
    return authErrorResponse(error)
  }
}
