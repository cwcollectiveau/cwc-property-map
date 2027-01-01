'use client'

import { useState, type FormEvent } from 'react'
import Link from 'next/link'
import { ArrowLeft, Check, Eye, EyeOff, KeyRound, Loader2, Mail } from 'lucide-react'

const inputClass =
  'h-11 w-full rounded-md border border-card-foreground/20 bg-card px-3.5 text-sm text-card-foreground transition placeholder:text-card-foreground/45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-card-foreground'

type Step = 'request' | 'reset' | 'done'

export function ForgotPasswordForm({ initialEmail = '' }: { initialEmail?: string }) {
  const [step, setStep] = useState<Step>('request')
  const [email, setEmail] = useState(initialEmail)
  const [code, setCode] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const requestCode = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (submitting) return
    setError(null)
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Enter the email on your account.')
      return
    }
    setSubmitting(true)
    try {
      const response = await fetch('/api/auth/forgot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim().toLowerCase() }),
      })
      const data = (await response.json().catch(() => null)) as
        | { ok?: boolean; message?: string; error?: string }
        | null
      if (!response.ok || !data?.ok) {
        setError(data?.error || 'Could not send a reset code. Please try again.')
        return
      }
      setMessage(data.message || 'We sent a 6-digit reset code to your email.')
      setStep('reset')
    } catch {
      setError('Could not reach the reset service. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  const resetPassword = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (submitting) return
    setError(null)
    if (!/^\d{6}$/.test(code.trim())) {
      setError('Enter the 6-digit code from your email.')
      return
    }
    if (password.length < 8) {
      setError('Use at least 8 characters for your new password.')
      return
    }
    if (password !== confirm) {
      setError('Those passwords do not match.')
      return
    }
    setSubmitting(true)
    try {
      const response = await fetch('/api/auth/reset', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim().toLowerCase(), code: code.trim(), password }),
      })
      const data = (await response.json().catch(() => null)) as
        | { ok?: boolean; message?: string; error?: string }
        | null
      if (!response.ok || !data?.ok) {
        setError(data?.error || 'That reset code could not be used. Try again.')
        return
      }
      setMessage(data.message || 'Password updated. You can sign in now.')
      setStep('done')
    } catch {
      setError('Could not reach the reset service. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  if (step === 'done') {
    return (
      <div className="flex flex-col gap-5">
        <span
          aria-hidden="true"
          className="grid h-11 w-11 place-items-center rounded-full border border-accent/50 bg-accent/25 text-card-foreground"
        >
          <Check className="h-5 w-5" />
        </span>
        <div>
          <p className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-card-foreground/55">
            Password reset
          </p>
          <h2 className="mt-1.5 text-2xl font-semibold tracking-tight">You&apos;re all set</h2>
          <p role="status" className="mt-2 text-pretty text-sm leading-relaxed text-card-foreground/70">
            {message}
          </p>
        </div>
        <Link
          href={`/login?email=${encodeURIComponent(email.trim())}`}
          className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-md bg-card-foreground px-4 text-sm font-semibold text-card transition hover:bg-card-foreground/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-card-foreground"
        >
          Sign in with your new password
        </Link>
      </div>
    )
  }

  if (step === 'reset') {
    return (
      <form onSubmit={resetPassword} noValidate className="flex flex-col gap-5">
        <div>
          <p className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-card-foreground/55">
            Check your inbox
          </p>
          <h2 className="mt-1.5 text-2xl font-semibold tracking-tight">Enter your reset code</h2>
          <p role="status" className="mt-1.5 text-pretty text-[13px] leading-relaxed text-card-foreground/65">
            {message} Sent to <span className="font-medium text-card-foreground">{email.trim()}</span>.
          </p>
        </div>

        {error && (
          <p
            id="reset-error"
            role="alert"
            className="rounded-md border border-destructive/40 bg-destructive/10 px-3.5 py-2.5 text-[13px] leading-relaxed text-card-foreground"
          >
            {error}
          </p>
        )}

        <div>
          <label htmlFor="reset-code" className="block text-sm font-medium">
            6-digit reset code
          </label>
          <input
            id="reset-code"
            name="code"
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            pattern="\d{6}"
            maxLength={6}
            value={code}
            onChange={(event) => setCode(event.target.value.replace(/\D/g, '').slice(0, 6))}
            placeholder="000000"
            aria-describedby={error ? 'reset-error' : undefined}
            className={`mt-2 font-mono tracking-[0.35em] ${inputClass}`}
          />
        </div>

        <div>
          <label htmlFor="reset-password" className="block text-sm font-medium">
            New password
          </label>
          <div className="relative mt-2">
            <input
              id="reset-password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="At least 8 characters"
              aria-describedby={error ? 'reset-error' : undefined}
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
          <label htmlFor="reset-confirm" className="block text-sm font-medium">
            Confirm new password
          </label>
          <input
            id="reset-confirm"
            name="confirm-password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="new-password"
            value={confirm}
            onChange={(event) => setConfirm(event.target.value)}
            aria-describedby={error ? 'reset-error' : undefined}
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
            <KeyRound aria-hidden="true" className="h-4 w-4" />
          )}
          {submitting ? 'Resetting password…' : 'Reset password'}
        </button>

        <div className="flex items-center justify-between gap-3 border-t border-card-foreground/12 pt-4 text-[13px]">
          <button
            type="button"
            onClick={() => {
              setStep('request')
              setError(null)
            }}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-sm font-medium text-card-foreground/70 transition hover:text-card-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-card-foreground"
          >
            <ArrowLeft aria-hidden="true" className="h-3.5 w-3.5" />
            Change email
          </button>
          <Link
            href="/login"
            className="rounded-sm font-medium text-card-foreground/70 underline decoration-card-foreground/30 underline-offset-4 transition hover:text-card-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-card-foreground"
          >
            Back to sign in
          </Link>
        </div>
      </form>
    )
  }

  return (
    <form onSubmit={requestCode} noValidate className="flex flex-col gap-5">
      <div>
        <p className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-card-foreground/55">
          Forgot password
        </p>
        <h2 className="mt-1.5 text-2xl font-semibold tracking-tight">Let&apos;s get you back in</h2>
        <p className="mt-1.5 text-pretty text-[13px] leading-relaxed text-card-foreground/65">
          Enter the email on your player account. We&apos;ll send a 6-digit reset code so you can
          set a new password.
        </p>
      </div>

      {error && (
        <p
          id="forgot-error"
          role="alert"
          className="rounded-md border border-destructive/40 bg-destructive/10 px-3.5 py-2.5 text-[13px] leading-relaxed text-card-foreground"
        >
          {error}
        </p>
      )}

      <div>
        <label htmlFor="forgot-email" className="block text-sm font-medium">
          Email
        </label>
        <input
          id="forgot-email"
          name="email"
          type="email"
          autoComplete="email"
          autoCapitalize="none"
          spellCheck={false}
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="you@email.com"
          aria-describedby={error ? 'forgot-error' : undefined}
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
          <Mail aria-hidden="true" className="h-4 w-4" />
        )}
        {submitting ? 'Sending code…' : 'Send reset code'}
      </button>

      <p className="border-t border-card-foreground/12 pt-4 text-center text-[13px] text-card-foreground/70">
        Remembered it?{' '}
        <Link
          href="/login"
          className="rounded-sm font-semibold text-card-foreground underline decoration-card-foreground/30 underline-offset-4 transition hover:decoration-card-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-card-foreground"
        >
          Back to sign in
        </Link>
      </p>
    </form>
  )
}
