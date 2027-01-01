'use client'

import { useState, type FormEvent } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowRight, Eye, EyeOff, Loader2, UserPlus } from 'lucide-react'
import type { SessionUser } from '@/lib/auth-types'
import { useAuth } from './auth-provider'

const inputClass =
  'h-11 w-full rounded-md border border-card-foreground/20 bg-card px-3.5 text-sm text-card-foreground transition placeholder:text-card-foreground/45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-card-foreground'

interface RegisterFormProps {
  nextPath: string
}

export function RegisterForm({ nextPath }: RegisterFormProps) {
  const router = useRouter()
  const { refresh } = useAuth()
  const [displayName, setDisplayName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [created, setCreated] = useState<SessionUser | null>(null)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (submitting) return
    setError(null)
    if (displayName.trim().length < 2) {
      setError('Display names need at least 2 characters.')
      return
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Enter a valid email address.')
      return
    }
    if (password.length < 8) {
      setError('Use at least 8 characters for your password.')
      return
    }
    if (password !== confirm) {
      setError('Those passwords do not match.')
      return
    }
    setSubmitting(true)
    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          displayName: displayName.trim(),
          email: email.trim().toLowerCase(),
          password,
        }),
      })
      const data = (await response.json().catch(() => null)) as
        | { ok?: boolean; user?: SessionUser; error?: string }
        | null
      if (!response.ok || !data?.ok || !data.user) {
        setError(data?.error || 'Could not create your account. Please try again.')
        return
      }
      await refresh()
      setCreated(data.user)
      router.refresh()
    } catch {
      setError('Could not reach the sign-up service. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  if (created) {
    return (
      <div className="flex flex-col gap-5">
        <div>
          <p className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-card-foreground/55">
            Account created
          </p>
          <h2 className="mt-1.5 text-2xl font-semibold tracking-tight">
            Welcome to the walk, {created.displayName}.
          </h2>
        </div>

        <div className="rounded-lg border border-card-foreground/15 bg-accent/25 px-4 py-4">
          <p className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-card-foreground/60">
            Your Player ID
          </p>
          <p className="mt-1 font-mono text-4xl font-semibold tracking-tight text-card-foreground">
            {created.playerId}
          </p>
          <p className="mt-2 text-[13px] leading-relaxed text-card-foreground/70">
            Assigned automatically. Save it — you can sign in with this Player ID or your email.
          </p>
        </div>

        <div className="flex flex-col gap-2.5">
          <Link
            href={nextPath}
            className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-md bg-card-foreground px-4 text-sm font-semibold text-card transition hover:bg-card-foreground/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-card-foreground"
          >
            Browse Robert St Drop
            <ArrowRight aria-hidden="true" className="h-4 w-4" />
          </Link>
          <Link
            href="/"
            className="inline-flex h-10 w-full items-center justify-center rounded-md border border-card-foreground/20 px-4 text-sm font-medium text-card-foreground transition hover:border-card-foreground/45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-card-foreground"
          >
            Back to home
          </Link>
        </div>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
      <div>
        <p className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-card-foreground/55">
          New player · P040+
        </p>
        <h2 className="mt-1.5 text-2xl font-semibold tracking-tight">Create your account</h2>
        <p className="mt-1.5 text-[13px] leading-relaxed text-card-foreground/65">
          Your Player ID is assigned automatically — P040 is next in line.
        </p>
      </div>

      {error && (
        <p
          id="register-error"
          role="alert"
          className="rounded-md border border-destructive/40 bg-destructive/10 px-3.5 py-2.5 text-[13px] leading-relaxed text-card-foreground"
        >
          {error}
        </p>
      )}

      <div>
        <label htmlFor="register-name" className="block text-sm font-medium">
          Display name
        </label>
        <input
          id="register-name"
          name="name"
          type="text"
          autoComplete="nickname"
          value={displayName}
          onChange={(event) => setDisplayName(event.target.value)}
          placeholder="How you appear on the leaderboard"
          aria-describedby={error ? 'register-error' : undefined}
          className={`mt-2 ${inputClass}`}
        />
      </div>

      <div>
        <label htmlFor="register-email" className="block text-sm font-medium">
          Email
        </label>
        <input
          id="register-email"
          name="email"
          type="email"
          autoComplete="email"
          autoCapitalize="none"
          spellCheck={false}
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="you@email.com"
          aria-describedby={error ? 'register-error' : undefined}
          className={`mt-2 ${inputClass}`}
        />
      </div>

      <div>
        <label htmlFor="register-password" className="block text-sm font-medium">
          Password
        </label>
        <div className="relative mt-2">
          <input
            id="register-password"
            name="password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="new-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="At least 8 characters"
            aria-describedby={error ? 'register-error' : undefined}
            className={`${inputClass} pr-11`}
          />
          <button
            type="button"
            onClick={() => setShowPassword((current) => !current)}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            className="absolute right-1.5 top-1/2 grid h-8 w-8 -translate-y-1/2 cursor-pointer place-items-center rounded-md text-card-foreground/60 transition hover:bg-card-foreground/8 hover:text-card-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-card-foreground"
          >
            {showPassword ? (
              <EyeOff aria-hidden="true" className="h-4 w-4" />
            ) : (
              <Eye aria-hidden="true" className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>

      <div>
        <label htmlFor="register-confirm" className="block text-sm font-medium">
          Confirm password
        </label>
        <input
          id="register-confirm"
          name="confirm-password"
          type={showPassword ? 'text' : 'password'}
          autoComplete="new-password"
          value={confirm}
          onChange={(event) => setConfirm(event.target.value)}
          aria-describedby={error ? 'register-error' : undefined}
          className={`mt-2 ${inputClass}`}
        />
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="mt-1 inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-card-foreground px-4 text-sm font-semibold text-card transition hover:bg-card-foreground/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-card-foreground disabled:cursor-wait disabled:opacity-70"
      >
        {submitting ? (
          <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />
        ) : (
          <UserPlus aria-hidden="true" className="h-4 w-4" />
        )}
        {submitting ? 'Creating your account…' : 'Create account'}
      </button>

      <p className="border-t border-card-foreground/12 pt-4 text-center text-[13px] text-card-foreground/70">
        Already collecting?{' '}
        <Link
          href={`/login?next=${encodeURIComponent(nextPath)}`}
          className="rounded-sm font-semibold text-card-foreground underline decoration-card-foreground/30 underline-offset-4 transition hover:decoration-card-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-card-foreground"
        >
          Sign in
        </Link>
      </p>
    </form>
  )
}
