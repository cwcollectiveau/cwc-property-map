'use client'

import { useState, type FormEvent } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Eye, EyeOff, Loader2, LogIn } from 'lucide-react'
import { useAuth } from './auth-provider'

const inputClass =
  'h-11 w-full rounded-md border border-card-foreground/20 bg-card px-3.5 text-sm text-card-foreground transition placeholder:text-card-foreground/45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-card-foreground'

interface LoginFormProps {
  nextPath: string
  initialIdentifier?: string
}

export function LoginForm({ nextPath, initialIdentifier = '' }: LoginFormProps) {
  const router = useRouter()
  const { refresh } = useAuth()
  const [identifier, setIdentifier] = useState(initialIdentifier)
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (submitting) return
    setError(null)
    if (identifier.trim() === '') {
      setError('Enter your Player ID or email.')
      return
    }
    if (password === '') {
      setError('Enter your password.')
      return
    }
    setSubmitting(true)
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier: identifier.trim(), password }),
      })
      const data = (await response.json().catch(() => null)) as
        | { ok?: boolean; error?: string }
        | null
      if (!response.ok || !data?.ok) {
        setError(data?.error || 'Could not sign in. Please try again.')
        return
      }
      await refresh()
      router.replace(nextPath)
      router.refresh()
    } catch {
      setError('Could not reach the sign-in service. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  const forgotHref = identifier.includes('@')
    ? `/forgot-password?email=${encodeURIComponent(identifier.trim())}`
    : '/forgot-password'
  const registerHref = `/register?next=${encodeURIComponent(nextPath)}`

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
      <div>
        <p className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-card-foreground/55">
          Player sign in
        </p>
        <h2 className="mt-1.5 text-2xl font-semibold tracking-tight">Welcome back</h2>
      </div>

      {error && (
        <p
          id="login-error"
          role="alert"
          className="rounded-md border border-destructive/40 bg-destructive/10 px-3.5 py-2.5 text-[13px] leading-relaxed text-card-foreground"
        >
          {error}
        </p>
      )}

      <div>
        <label htmlFor="login-identifier" className="block text-sm font-medium">
          Player ID or email
        </label>
        <input
          id="login-identifier"
          name="identifier"
          type="text"
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          value={identifier}
          onChange={(event) => setIdentifier(event.target.value)}
          placeholder="P001 or you@email.com"
          aria-describedby={error ? 'login-error' : undefined}
          className={`mt-2 ${inputClass}`}
        />
      </div>

      <div>
        <div className="flex items-baseline justify-between gap-3">
          <label htmlFor="login-password" className="block text-sm font-medium">
            Password
          </label>
          <Link
            href={forgotHref}
            className="rounded-sm text-[12px] font-medium text-card-foreground/70 underline decoration-card-foreground/30 underline-offset-4 transition hover:text-card-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-card-foreground"
          >
            Forgot password?
          </Link>
        </div>
        <div className="relative mt-2">
          <input
            id="login-password"
            name="password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            aria-describedby={error ? 'login-error' : undefined}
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

      <button
        type="submit"
        disabled={submitting}
        className="mt-1 inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-card-foreground px-4 text-sm font-semibold text-card transition hover:bg-card-foreground/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-card-foreground disabled:cursor-wait disabled:opacity-70"
      >
        {submitting ? (
          <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />
        ) : (
          <LogIn aria-hidden="true" className="h-4 w-4" />
        )}
        {submitting ? 'Signing in…' : 'Sign in'}
      </button>

      <p className="border-t border-card-foreground/12 pt-4 text-center text-[13px] text-card-foreground/70">
        New to Chill Walk Collective?{' '}
        <Link
          href={registerHref}
          className="rounded-sm font-semibold text-card-foreground underline decoration-card-foreground/30 underline-offset-4 transition hover:decoration-card-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-card-foreground"
        >
          Create your player account
        </Link>
      </p>
    </form>
  )
}
