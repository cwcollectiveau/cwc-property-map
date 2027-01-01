import type { Metadata } from 'next'
import { AuthShell } from '@/components/auth-shell'
import { RegisterForm } from '@/components/register-form'
import { safeNextPath } from '@/lib/auth-redirect'

export const metadata: Metadata = {
  title: 'Create your player account — Chill Walk Collective',
  description:
    'Register for Chill Walk Collective and get your Player ID automatically — P040 onward.',
}

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string | string[] }>
}) {
  const params = await searchParams
  const nextPath = safeNextPath(params.next, '/street')

  return (
    <AuthShell
      eyebrow="Register"
      title="Claim your Player ID."
      description="Create a player account to join the Robert St drop, track your safe in My Portfolio, and claim a daily C$1 login bonus. The next Player ID is assigned automatically."
    >
      <RegisterForm nextPath={nextPath} />
    </AuthShell>
  )
}
