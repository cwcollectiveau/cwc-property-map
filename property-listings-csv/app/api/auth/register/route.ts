import { NextResponse } from 'next/server'
import { registerPlayer, setSessionCookie, authErrorResponse } from '@/lib/auth-server'
import { validateDisplayName, validateEmail, validatePassword } from '@/lib/auth-validation'

export const runtime = 'nodejs'

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => null)) as Record<string, unknown> | null
    if (!body) {
      return NextResponse.json({ ok: false, error: 'Invalid request.' }, { status: 400 })
    }

    const nameError = validateDisplayName(body.displayName)
    if (nameError) {
      return NextResponse.json({ ok: false, error: nameError }, { status: 400 })
    }
    const emailError = validateEmail(body.email)
    if (emailError) {
      return NextResponse.json({ ok: false, error: emailError }, { status: 400 })
    }
    const passwordError = validatePassword(body.password)
    if (passwordError) {
      return NextResponse.json({ ok: false, error: passwordError }, { status: 400 })
    }

    const user = await registerPlayer(
      (body.displayName as string).trim(),
      (body.email as string).trim().toLowerCase(),
      body.password as string,
    )
    await setSessionCookie(user)
    return NextResponse.json({ ok: true, user }, { status: 201 })
  } catch (error) {
    return authErrorResponse(error)
  }
}
