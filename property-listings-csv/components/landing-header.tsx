'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Building2, Loader2, LogIn, Trophy, Wallet } from 'lucide-react'
import { useAuth } from './auth-provider'

const navLinks = [
  { href: '/street', label: 'Street Drop', icon: Building2 },
  { href: '/portfolio', label: 'My Portfolio', icon: Wallet },
  { href: '/leaderboard', label: 'Leaderboard', icon: Trophy },
]

export function LandingHeader() {
  const { user, isLoading, signOut } = useAuth()
  const [signingOut, setSigningOut] = useState(false)

  const handleSignOut = async () => {
    if (signingOut) return
    setSigningOut(true)
    try {
      await signOut()
    } finally {
      setSigningOut(false)
    }
  }

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur-md">
      <div className="mx-auto max-w-6xl px-6">
        <div className="flex items-center justify-between gap-3 py-4">
          <Link
            href="/"
            className="flex items-center gap-3 rounded-sm text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
          >
            <span
              aria-hidden="true"
              className="grid h-9 w-9 shrink-0 place-items-center rounded-[5px] bg-foreground font-mono text-[10px] font-semibold tracking-tight text-background"
            >
              MCW
            </span>
            <span className="hidden flex-col leading-none md:flex">
              <span className="text-[15px] font-semibold tracking-tight">Chill Walk Collective</span>
              <span className="mt-1 font-mono text-[9.5px] uppercase tracking-[0.18em] text-muted-foreground">
                South East QLD · Robert St Drop 1
              </span>
            </span>
          </Link>

          <div className="flex min-w-0 items-center justify-end gap-2">
            {isLoading ? (
              <span className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-muted-foreground">
                Checking session…
              </span>
            ) : user ? (
              <div className="flex items-center gap-2">
                <span className="whitespace-nowrap font-mono text-[10px] tracking-[0.02em] text-accent sm:text-[10.5px]">
                  Logged in as {user.playerId}
                </span>
                <button
                  type="button"
                  onClick={handleSignOut}
                  disabled={signingOut}
                  className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-md border border-border px-2.5 font-mono text-[10px] tracking-[0.02em] text-muted-foreground transition hover:border-foreground/40 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-wait disabled:opacity-70"
                >
                  {signingOut && <Loader2 aria-hidden="true" className="h-3 w-3 animate-spin" />}
                  Sign out
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-1.5">
                <Link
                  href="/login?next=%2Fstreet"
                  className="inline-flex h-8 items-center gap-1.5 rounded-md px-2.5 text-xs font-medium text-muted-foreground transition hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  <LogIn aria-hidden="true" className="h-3.5 w-3.5" />
                  Sign in
                </Link>
                <Link
                  href="/register?next=%2Fstreet"
                  className="inline-flex h-8 items-center rounded-md bg-foreground px-3 text-xs font-semibold text-background transition hover:bg-foreground/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  Join
                </Link>
              </div>
            )}
          </div>
        </div>

        <nav aria-label="Chill Walk pages" className="-mt-1 overflow-x-auto pb-3">
          <div className="flex w-fit items-center gap-1 rounded-lg border border-border bg-secondary/55 p-1">
            {navLinks.map(({ href, label, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                className="inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-md px-3 text-xs font-medium text-muted-foreground transition hover:bg-foreground/6 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent sm:px-3.5 sm:text-[13px]"
              >
                <Icon aria-hidden="true" className="h-3.5 w-3.5" />
                {label}
              </Link>
            ))}
          </div>
        </nav>
      </div>
    </header>
  )
}
