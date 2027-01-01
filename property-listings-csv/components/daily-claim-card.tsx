'use client'

import { useId } from 'react'
import Link from 'next/link'
import { Check, Coins, Loader2, LogIn } from 'lucide-react'
import { cn } from '@/lib/utils'
import { formatClaimCountdown, useDailyClaim } from '@/lib/use-daily-claim'
import { useAuth } from './auth-provider'

interface DailyClaimCardProps {
  nextPath?: string
  baseLiquid?: number | null
  className?: string
}

const buttonClass =
  'inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-md bg-accent px-5 text-sm font-semibold text-accent-foreground transition hover:bg-accent/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-wait disabled:opacity-70'

export function DailyClaimCard({ nextPath = '/', baseLiquid, className }: DailyClaimCardProps) {
  const headingId = useId()
  const { user, isLoading: authLoading } = useAuth()
  const { ready, hasActiveClaim, canClaim, isClaiming, error, justClaimed, remainingMs, claim } =
    useDailyClaim(user?.playerId ?? null, baseLiquid)

  const loginHref = `/login?next=${encodeURIComponent(nextPath)}`

  return (
    <section
      aria-labelledby={headingId}
      className={cn(
        'rounded-lg border border-accent/35 bg-accent/[0.07] p-5 sm:p-6',
        className,
      )}
    >
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between sm:gap-8">
        <div className="flex items-start gap-3.5">
          <span
            aria-hidden="true"
            className="grid h-10 w-10 shrink-0 place-items-center rounded-md border border-accent/40 bg-background/40 text-accent"
          >
            <Coins className="h-5 w-5" />
          </span>
          <div>
            <p className="eyebrow">Daily login bonus</p>
            <h2 id={headingId} className="mt-1 text-xl font-semibold tracking-tight sm:text-2xl">
              Claim Daily C$1
            </h2>
            <p className="mt-1.5 max-w-md text-pretty text-[13px] leading-relaxed text-muted-foreground">
              {user
                ? `Signed in as ${user.playerId}. One free Chill Dollar every 24 hours — claim it on the home page or in My Portfolio.`
                : 'One free Chill Dollar every 24 hours for signed-in collectors. Sign in to start your streak.'}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 flex-col items-stretch gap-2 sm:items-end">
          {authLoading ? (
            <p role="status" className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-muted-foreground">
              Checking your session…
            </p>
          ) : !user ? (
            <Link href={loginHref} className={buttonClass}>
              <LogIn aria-hidden="true" className="h-4 w-4" />
              Sign in to claim your daily C$1
            </Link>
          ) : !ready ? (
            <p role="status" className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-muted-foreground">
              Checking today&apos;s bonus…
            </p>
          ) : hasActiveClaim ? (
            <div className="rounded-md border border-accent/35 bg-background/45 px-4 py-2.5 text-center sm:text-right">
              <p className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-muted-foreground">
                {justClaimed ? 'C$1 added to your safe' : 'Daily C$1 claimed'}
              </p>
              <p className="mt-1 font-mono text-[15px] font-medium tabular-nums text-accent">
                Next claim in {formatClaimCountdown(remainingMs)}
              </p>
            </div>
          ) : (
            <button
              type="button"
              onClick={claim}
              disabled={!canClaim || isClaiming}
              className={buttonClass}
            >
              {isClaiming ? (
                <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />
              ) : (
                <Coins aria-hidden="true" className="h-4 w-4" />
              )}
              {isClaiming ? 'Claiming…' : 'Claim Daily C$1'}
            </button>
          )}

          {justClaimed && hasActiveClaim && (
            <p
              role="status"
              className="flex items-center justify-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-accent sm:justify-end"
            >
              <Check aria-hidden="true" className="h-3.5 w-3.5" />
              +C$1 added
            </p>
          )}
          {error && (
            <p role="alert" className="max-w-xs text-pretty text-[12px] leading-snug text-destructive">
              {error}
            </p>
          )}
        </div>
      </div>
    </section>
  )
}
