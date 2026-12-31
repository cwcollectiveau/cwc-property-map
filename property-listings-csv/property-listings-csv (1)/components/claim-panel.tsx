'use client'

import { useEffect, useState } from 'react'
import { BadgeCheck, Check, ClipboardCopy, Loader2, RefreshCw, UserRoundSearch } from 'lucide-react'
import { formatCSharp } from '@/lib/player-dashboard'
import type { Property } from '@/lib/property-meta'
import { usePlayerDashboard } from '@/lib/use-player-dashboard'
import { useSelectedPlayerId } from '@/lib/use-selected-player'

const CLAIM_FORM_URL = ''

const amountFormatter = new Intl.NumberFormat('en-AU', { maximumFractionDigits: 2 })
const formatAmount = (value: number) => amountFormatter.format(value)

async function copyToClipboard(text: string) {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text)
      return true
    }
  } catch {
    // Fall through to the legacy path when clipboard permission is denied.
  }
  try {
    const textarea = document.createElement('textarea')
    textarea.value = text
    textarea.setAttribute('readonly', '')
    textarea.style.position = 'fixed'
    textarea.style.opacity = '0'
    document.body.appendChild(textarea)
    textarea.select()
    const copied = document.execCommand('copy')
    document.body.removeChild(textarea)
    return copied
  } catch {
    return false
  }
}

const primaryButtonClass =
  'mt-3 inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-card-foreground px-4 text-sm font-semibold text-card transition hover:bg-card-foreground/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-card-foreground'

interface ClaimPanelProps {
  property: Property
  onSwitchPlayer?: () => void
}

export function ClaimPanel({ property, onSwitchPlayer }: ClaimPanelProps) {
  const { selectedId } = useSelectedPlayerId()
  const { players, error, isLoading, refresh } = usePlayerDashboard()
  const [claimState, setClaimState] = useState<'idle' | 'copied' | 'failed'>('idle')

  const player = selectedId ? (players.find((entry) => entry.id === selectedId) ?? null) : null
  const owner = property.owner.trim()
  const loading = isLoading && players.length === 0

  useEffect(() => {
    setClaimState('idle')
  }, [property.id, selectedId])

  const claimMessage = player
    ? `CLAIM | ${player.id} | ${property.address} | ${formatAmount(property.price)} C$`
    : ''

  const handleClaim = async () => {
    if (!player) return
    const copied = await copyToClipboard(claimMessage)
    setClaimState(copied ? 'copied' : 'failed')
    if (copied && CLAIM_FORM_URL !== '') {
      window.open(CLAIM_FORM_URL, '_blank', 'noopener,noreferrer')
    }
  }

  const switchButton = onSwitchPlayer ? (
    <button
      type="button"
      onClick={onSwitchPlayer}
      className="cursor-pointer rounded-sm font-mono text-[9.5px] uppercase tracking-[0.12em] text-card-foreground/60 underline decoration-card-foreground/30 underline-offset-4 transition hover:text-card-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-card-foreground"
    >
      Switch Player
    </button>
  ) : null

  return (
    <div className="mt-6 rounded-lg border border-card-foreground/15 bg-card-foreground/[0.04] p-4">
      <div className="flex items-center justify-between gap-3">
        <h3 className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-card-foreground/55">
          Claim / Buy Property
        </h3>
        {player && switchButton}
      </div>

      {owner !== '' ? (
        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-card-foreground/25 bg-accent/50 px-3 py-1.5 font-mono text-[10px] font-medium uppercase tracking-[0.1em] text-card-foreground">
            <BadgeCheck aria-hidden="true" className="h-3.5 w-3.5" />
            Owned by {owner}
          </span>
          {player && (
            <p className="text-[12px] leading-snug text-card-foreground/60">
              Claiming as {player.name} · {player.id}
            </p>
          )}
        </div>
      ) : loading && selectedId ? (
        <p
          role="status"
          className="mt-3 flex items-center gap-2 text-[13px] text-card-foreground/65"
        >
          <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />
          Checking {selectedId}&apos;s C$ balance…
        </p>
      ) : error && players.length === 0 && selectedId ? (
        <div role="alert" className="mt-3 flex flex-col gap-3">
          <p className="text-pretty text-[13px] leading-relaxed text-card-foreground/75">
            Couldn&apos;t check {selectedId}&apos;s balance. {error.message}
          </p>
          <button
            type="button"
            onClick={refresh}
            className="inline-flex h-9 cursor-pointer items-center justify-center gap-2 self-start rounded-md border border-card-foreground/25 px-3.5 font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-card-foreground transition hover:border-card-foreground/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-card-foreground"
          >
            <RefreshCw aria-hidden="true" className="h-3.5 w-3.5" />
            Try again
          </button>
        </div>
      ) : !player ? (
        <>
          <p className="mt-2 text-pretty text-[13px] leading-relaxed text-card-foreground/65">
            Pick a Player ID in My Portfolio to claim this deed with your live C$ balance.
          </p>
          {onSwitchPlayer && (
            <button type="button" onClick={onSwitchPlayer} className={primaryButtonClass}>
              <UserRoundSearch aria-hidden="true" className="h-4 w-4" />
              Select Your Player ID to Claim
            </button>
          )}
        </>
      ) : (
        <>
          <p className="mt-2 text-[13px] leading-relaxed text-card-foreground/70">
            <span className="font-medium text-card-foreground">{player.name}</span> · {player.id} ·
            Liquid balance{' '}
            <span className="font-mono font-medium tabular-nums text-card-foreground">
              {formatCSharp(player.liquid)}
            </span>
          </p>

          {player.liquid >= property.price ? (
            <button type="button" onClick={handleClaim} className={primaryButtonClass}>
              {claimState === 'copied' ? (
                <Check aria-hidden="true" className="h-4 w-4" />
              ) : (
                <ClipboardCopy aria-hidden="true" className="h-4 w-4" />
              )}
              {claimState === 'copied'
                ? 'Claim Copied'
                : `Claim Property (${formatAmount(property.price)} C$)`}
            </button>
          ) : (
            <>
              <button
                type="button"
                disabled
                className="mt-3 inline-flex h-11 w-full cursor-not-allowed items-center justify-center gap-2 rounded-md border border-card-foreground/20 bg-card-foreground/[0.05] px-4 text-sm font-medium text-card-foreground/60"
              >
                Need {formatAmount(property.price - player.liquid)} more C$
              </button>
              <p className="mt-2 text-[12px] leading-relaxed text-card-foreground/55">
                This deed costs {formatCSharp(property.price)} — your liquid balance is{' '}
                {formatCSharp(player.liquid)}.
              </p>
            </>
          )}
        </>
      )}

      <div
        role="status"
        aria-live="polite"
        className={
          claimState === 'idle'
            ? 'sr-only'
            : 'mt-3 rounded-md border border-card-foreground/15 bg-card px-3 py-2.5 text-[12.5px] leading-relaxed text-card-foreground'
        }
      >
        {claimState !== 'idle' && player && (
          <>
            {claimState === 'copied' ? (
              <p className="flex items-start gap-2">
                <Check aria-hidden="true" className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                <span>
                  Claim copied! Send this to @chillwalkcollective via DM or comment to lock it in.
                </span>
              </p>
            ) : (
              <p className="text-pretty">
                Couldn&apos;t copy automatically — select the claim message below and copy it.
              </p>
            )}
            <p className="mt-2 select-all break-words rounded-sm border border-card-foreground/12 bg-card-foreground/[0.04] px-2 py-1.5 font-mono text-[10.5px] tracking-[0.02em] text-card-foreground/80">
              {claimMessage}
            </p>
          </>
        )}
      </div>
    </div>
  )
}
