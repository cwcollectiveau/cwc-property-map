import type { Metadata } from 'next'
import { AuthShell } from '@/components/auth-shell'
import { LoginForm } from '@/components/login-form'
import { safeNextPath } from '@/lib/auth-redirect'

export const metadata: Metadata = {
  title: 'Sign in — Chill Walk Collective',
  description: 'Sign in with your Player ID or email to buy Robert St deeds and claim your daily C$1.',
}

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string | string[]; email?: string | string[] }>
}) {
  const params = await searchParams
  const nextPath = safeNextPath(params.next, '/street')
  const email = Array.isArray(params.email) ? params.email[0] : params.email

  return (
    <AuthShell
      eyebrow="Player sign in"
      title="Back to your safe."
      description="Sign in to buy and claim Robert St deeds, open My Portfolio, and collect your daily C$1 bonus. Street Drop and the Leaderboard stay open to everyone."
    >
      <LoginForm nextPath={nextPath} initialIdentifier={email ?? ''} />
    </AuthShell>
  )
}
