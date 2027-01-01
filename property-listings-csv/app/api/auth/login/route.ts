import { NextResponse } from 'next/server'
import { loginWithPassword, setSessionCookie, authErrorResponse } from '@/lib/auth-server'
import { validateLoginIdentifier, validatePassword } from '@/lib/auth-validation'

export const runtime = 'nodejs'

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => null)) as Record<string, unknown> | null
    if (!body) {
      return NextResponse.json({ ok: false, error: 'Invalid request.' }, { status: 400 })
    }

    const identifier = typeof body.identifier === 'string' ? body.identifier.trim() : ''
    const identifierError = validateLoginIdentifier(identifier)
    if (identifierError) {
      return NextResponse.json({ ok: false, error: identifierError }, { status: 400 })
    }
    if (typeof body.password !== 'string' || body.password.length === 0) {
      return NextResponse.json({ ok: false, error: 'Enter your password.' }, { status: 400 })
    }
    const passwordError = validatePassword(body.password, 1)
    if (passwordError) {
      return NextResponse.json({ ok: false, error: passwordError }, { status: 400 })
    }

    const user = await loginWithPassword(identifier, body.password)
    await setSessionCookie(user)
    return NextResponse.json({ ok: true, user })
  } catch (error) {
    return authErrorResponse(error)
  }
}
