import type { Metadata } from 'next'
import { AuthShell } from '@/components/auth-shell'
import { ForgotPasswordForm } from '@/components/forgot-password-form'

export const metadata: Metadata = {
  title: 'Reset your password — Chill Walk Collective',
  description: 'Request a 6-digit email reset code and set a new password for your player account.',
}

export default async function ForgotPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ email?: string | string[] }>
}) {
  const params = await searchParams
  const email = Array.isArray(params.email) ? params.email[0] : params.email

  return (
    <AuthShell
      eyebrow="Account recovery"
      title="Reset your password."
      description="Enter the email on your player account and we'll send a 6-digit reset code. Use it to set a new password and get straight back to the walk."
    >
      <ForgotPasswordForm initialEmail={email ?? ''} />
    </AuthShell>
  )
}
