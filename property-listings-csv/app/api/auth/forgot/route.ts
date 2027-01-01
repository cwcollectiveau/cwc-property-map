import { NextResponse } from 'next/server'
import { requestPasswordReset, authErrorResponse } from '@/lib/auth-server'
import { validateEmail } from '@/lib/auth-validation'

export const runtime = 'nodejs'

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => null)) as Record<string, unknown> | null
    if (!body) {
      return NextResponse.json({ ok: false, error: 'Invalid request.' }, { status: 400 })
    }

    const emailError = validateEmail(body.email)
    if (emailError) {
      return NextResponse.json({ ok: false, error: emailError }, { status: 400 })
    }

    const message = await requestPasswordReset((body.email as string).trim().toLowerCase())
    return NextResponse.json({ ok: true, message })
  } catch (error) {
    return authErrorResponse(error)
  }
}
