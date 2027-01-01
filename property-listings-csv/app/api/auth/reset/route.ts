import { NextResponse } from 'next/server'
import { resetPassword, authErrorResponse } from '@/lib/auth-server'
import { validateEmail, validatePassword, validateResetCode } from '@/lib/auth-validation'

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
    const codeError = validateResetCode(body.code)
    if (codeError) {
      return NextResponse.json({ ok: false, error: codeError }, { status: 400 })
    }
    const passwordError = validatePassword(body.password)
    if (passwordError) {
      return NextResponse.json({ ok: false, error: passwordError }, { status: 400 })
    }

    const message = await resetPassword(
      (body.email as string).trim().toLowerCase(),
      (body.code as string).trim(),
      body.password as string,
    )
    return NextResponse.json({ ok: true, message })
  } catch (error) {
    return authErrorResponse(error)
  }
}
