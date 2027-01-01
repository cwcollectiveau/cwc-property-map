import { NextResponse } from 'next/server'
import { getSessionUser } from '@/lib/auth-server'

export const runtime = 'nodejs'

export async function GET() {
  const user = await getSessionUser()
  return NextResponse.json(
    { user },
    { status: 200, headers: { 'Cache-Control': 'no-store' } },
  )
}
