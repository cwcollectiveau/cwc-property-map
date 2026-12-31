'use client'

import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import {
  ArrowLeftRight,
  Award,
  Coins,
  Gem,
  Lock,
  MapPin,
  Recycle,
  RefreshCw,
  ShieldCheck,
  Upload,
} from 'lucide-react'
import {
  formatCC,
  formatCSharp,
  mintBadgeLabel,
  playerHandle,
  type DashboardPlayer,
} from '@/lib/player-dashboard'
import { usePlayerDashboard } from '@/lib/use-player-dashboard'
import { useSelectedPlayerId } from '@/lib/use-selected-player'
import type { Property } from '@/lib/property-meta'
import { DeedCard } from './deed-card'
import { DeedDrawer } from './deed-drawer'
import { PlayerSelector } from './player-selector'

function initials(name: string) {
  return name
    .split(' ')
    .filter(Boolean)
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()
}

function payoutNote(player: DashboardPlayer) {
  if (player.payoutDate) {
    return `Next weekly payout ${formatCSharp(player.payoutAmount)} on ${player.payoutDate}.`
  }
  if (player.payoutAmount > 0) {
    return `Weekly payout ${formatCSharp(player.payoutAmount)} — date to be scheduled.`
  }
  return 'No weekly payout scheduled yet.'
}

export function PortfolioView({ properties }: { properties: Property[] }) {
  const { players, error, isLoading, refresh } = usePlayerDashboard()
  const { selectedId, setSelectedId } = useSelectedPlayerId()
  const [selectedDeedId, setSelectedDeedId] = useState<string | null>(null)
  const [uploadNote, setUploadNote] = useState<string | null>(null)

  const player = players.find((entry) => entry.id === selectedId) ?? players[0] ?? null
  const playerId = player?.id ?? null

  // Remember whichever account My Portfolio resolves to so the Street Drop
  // deed drawer can claim with the same Player ID after a refresh.
  useEffect(() => {
    if (player && player.id !== selectedId) setSelectedId(player.id)
  }, [player, selectedId, setSelectedId])

  const owned = useMemo(
    () => properties.filter((property) => playerId !== null && property.owner === playerId),
    [properties, playerId],
  )
  const selectedDeed = selectedDeedId
    ? (owned.find((property) => property.id === selectedDeedId) ?? null)
    : null

  const closeDrawer = useCallback(() => setSelectedDeedId(null), [])

  const switchPlayerFromDrawer = useCallback(() => {
    setSelectedDeedId(null)
    requestAnimationFrame(() => {
      document.getElementById('player-lookup')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    })
  }, [])

  const handleUploadPlaceholder = (property?: Property) => {
    const target = property
      ? ` of ${property.address} (${property.id})`
      : player
        ? ` for ${player.name} (${player.id})`
        : ''
    setUploadNote(
      `Photo upload is a placeholder in this demo — nothing left your browser. When uploads go live, a verified real photo${target} pays the +Bonus C$.`,
    )
  }

  const badge = player ? mintBadgeLabel(player.badge) : null

  return (
    <>
      <section className="mx-auto max-w-6xl px-6 pb-2 pt-14 sm:pt-20">
        <p className="eyebrow">Player account &amp; safe · Live Player_Dashboard</p>
        <h1 className="mt-5 max-w-4xl text-balance text-[2.75rem] font-semibold leading-[0.95] tracking-[-0.035em] sm:text-6xl lg:text-7xl">
          Your account &amp; safe<span className="text-accent">.</span>
        </h1>
        <p className="mt-6 max-w-2xl text-pretty text-base leading-relaxed text-muted-foreground sm:text-lg">
          Look up any collector from the live Player_Dashboard sheet by Player ID, name or
          @handle. Each account shows the Chill Dollars, Chill Coins and Gems sitting in their
          safe — straight from the sheet, no rebuild needed.
        </p>
      </section>

      <section
        id="player-lookup"
        aria-label="Player account lookup"
        className="mx-auto mt-10 max-w-6xl scroll-mt-32 px-6"
      >
        <div className="rounded-lg border border-border bg-secondary/35 p-4 sm:p-5">
          <PlayerSelector players={players} selectedId={playerId} onSelect={setSelectedId} />

          {isLoading && players.length === 0 && (
            <p
              role="status"
              className="mt-4 rounded-lg border border-dashed border-border bg-background/40 px-4 py-6 text-center text-sm text-muted-foreground"
            >
              Loading player accounts from the live Player_Dashboard sheet…
            </p>
          )}

          {error && players.length === 0 && (
            <div
              role="alert"
              className="mt-4 flex flex-col items-start gap-3 rounded-lg border border-destructive/40 bg-destructive/10 px-4 py-4 text-sm sm:flex-row sm:items-center sm:justify-between"
            >
              <p className="text-pretty leading-relaxed text-foreground">
                Couldn&apos;t load the Player_Dashboard sheet. {error.message}
              </p>
              <button
                type="button"
                onClick={refresh}
                className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-2 rounded-md border border-border bg-background px-3.5 font-mono text-[10.5px] font-medium uppercase tracking-[0.12em] text-foreground transition hover:border-accent hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                <RefreshCw aria-hidden="true" className="h-3.5 w-3.5" />
                Try again
              </button>
            </div>
          )}

          {player && (
            <div className="mt-4 flex flex-col gap-4 border-t border-border pt-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3.5">
                <span
                  aria-hidden="true"
                  className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-accent/50 bg-accent/10 font-mono text-[11px] font-medium text-accent"
                >
                  {initials(player.name)}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-lg font-semibold tracking-tight">{player.name}</p>
                  <p className="mt-0.5 truncate font-mono text-[10.5px] uppercase tracking-[0.12em] text-muted-foreground">
                    {playerHandle(player)} · {player.id}
                  </p>
                </div>
              </div>
              <ul className="flex flex-wrap items-center gap-2">
                {badge && (
                  <li className="inline-flex items-center gap-1.5 rounded-full border border-accent/40 bg-accent/10 px-2.5 py-1 font-mono text-[9.5px] uppercase tracking-[0.12em] text-accent">
                    <Award aria-hidden="true" className="h-3.5 w-3.5" />
                    {badge}
                    <span className="sr-only"> — Mint Prestige Badge</span>
                  </li>
                )}
                {player.since && (
                  <li className="inline-flex items-center gap-1.5 rounded-full border border-border px-2.5 py-1 font-mono text-[9.5px] uppercase tracking-[0.12em] text-muted-foreground">
                    <MapPin aria-hidden="true" className="h-3.5 w-3.5" />
                    Player since {player.since}
                  </li>
                )}
              </ul>
            </div>
          )}
        </div>
      </section>

      {player && (
        <>
          <section aria-labelledby="safe-title" className="mx-auto mt-14 max-w-6xl px-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="eyebrow">My Safe / Finances</p>
                <h2
                  id="safe-title"
                  className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl"
                >
                  What is in {player.name}&apos;s safe
                </h2>
              </div>
              <button
                type="button"
                disabled
                aria-disabled="true"
                title="Player-to-player trading is on the roadmap"
                className="inline-flex cursor-not-allowed items-center gap-2 rounded-full border border-border bg-secondary/40 px-3 py-1.5 font-mono text-[9.5px] uppercase tracking-[0.12em] text-muted-foreground/80"
              >
                <ArrowLeftRight aria-hidden="true" className="h-3.5 w-3.5" />
                Trade Gems / Properties (Coming Soon)
                <Lock aria-hidden="true" className="h-3 w-3" />
              </button>
            </div>

            <dl className="mt-6 grid grid-cols-1 gap-px overflow-hidden rounded-lg border border-border bg-border md:grid-cols-3">
              <SafeCard
                icon={<Coins className="h-5 w-5" />}
                label="C$"
                sublabel="Chill Dollars · liquid balance"
                value={formatCSharp(player.liquid)}
                notes={[
                  `Lifetime earned ${formatCSharp(player.lifetimeEarned)}.`,
                  payoutNote(player),
                ]}
              />
              <SafeCard
                icon={<Recycle className="h-5 w-5" />}
                label="CC"
                sublabel="Chill Coins · recycled containers"
                value={formatCC(player.ccBalance)}
                notes={[`Lifetime CC earned ${formatCC(player.lifetimeCC)}.`]}
              />
              <SafeCard
                icon={<Gem className="h-5 w-5" />}
                label="Gems / Minerals"
                sublabel="Found in videos · long walks"
                value={formatCSharp(player.mineralValue)}
                badge={
                  <span className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full border border-accent/40 bg-accent/10 px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.12em] text-accent">
                    <ShieldCheck aria-hidden="true" className="h-3 w-3" />
                    In Safe
                  </span>
                }
                notes={[
                  'In Safe slot — ready for future player-to-player trading for C$ or properties.',
                ]}
              />
            </dl>

            <dl className="mt-3 grid grid-cols-1 gap-px overflow-hidden rounded-lg border border-border/70 bg-border/70 sm:grid-cols-3">
              <MiniStat
                label="C$ total assets"
                value={formatCSharp(player.totalAssets)}
                note="Liquid C$ + minerals + property value"
              />
              <MiniStat
                label="Property asset value"
                value={formatCSharp(player.propertyValue)}
                note="Deeds held in the register"
              />
              <MiniStat
                label="Weekly business income"
                value={formatCSharp(player.weeklyBusinessIncome)}
                note="Businesses on the street"
              />
            </dl>
          </section>

          <section aria-labelledby="portfolio-held" className="mx-auto mt-14 max-w-6xl px-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="eyebrow">Owned properties</p>
                <h2
                  id="portfolio-held"
                  className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl"
                >
                  Deeds held under {player.id}
                </h2>
              </div>
              <p className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-muted-foreground">
                {owned.length} of {properties.length} deeds on Robert St
              </p>
            </div>

            <div className="mt-6 flex flex-col gap-4 rounded-lg border border-dashed border-border bg-secondary/30 p-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
              <p
                id="photo-upload-note"
                className="max-w-2xl text-[13px] leading-relaxed text-muted-foreground"
              >
                <span className="font-medium text-foreground">
                  Upload Real Photo (+Bonus C$)
                </span>{' '}
                is a placeholder in this demo. Once photo uploads are wired, a verified photo of
                the real street address confirms the deed and pays a C$ bonus on top of its rent.
              </p>
              <button
                type="button"
                onClick={() => handleUploadPlaceholder()}
                aria-describedby="photo-upload-note"
                className="inline-flex h-10 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-md border border-dashed border-accent/50 bg-accent/[0.06] px-3.5 font-mono text-[10.5px] font-medium uppercase tracking-[0.12em] text-accent transition hover:border-accent hover:bg-accent/12 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                <Upload aria-hidden="true" className="h-3.5 w-3.5" />
                Upload Real Photo (+Bonus C$)
              </button>
            </div>

            <p
              role="status"
              aria-live="polite"
              className={
                uploadNote
                  ? 'mt-3 rounded-md border border-accent/40 bg-accent/10 px-3.5 py-2.5 text-[13px] leading-relaxed text-foreground'
                  : 'sr-only'
              }
            >
              {uploadNote ?? ''}
            </p>

            {owned.length > 0 ? (
              <ul className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {owned.map((property) => (
                  <li key={property.id} className="flex flex-col gap-2.5">
                    <DeedCard
                      property={property}
                      selected={selectedDeedId === property.id}
                      onSelect={setSelectedDeedId}
                    />
                    <button
                      type="button"
                      onClick={() => handleUploadPlaceholder(property)}
                      aria-describedby="photo-upload-note"
                      className="inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-md border border-dashed border-accent/50 bg-accent/[0.06] px-3.5 font-mono text-[10.5px] font-medium uppercase tracking-[0.12em] text-accent transition hover:border-accent hover:bg-accent/12 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                    >
                      <Upload aria-hidden="true" className="h-3.5 w-3.5" />
                      Upload Real Photo (+Bonus C$)
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="mt-6 rounded-lg border border-dashed border-border px-6 py-14 text-center">
                <p className="text-balance text-base font-medium text-foreground">
                  No deeds owned yet — ready for the Robert St drop
                </p>
                <p className="mx-auto mt-2 max-w-md text-pretty text-sm leading-relaxed text-muted-foreground">
                  When the drop opens, any deed whose Owner (Player ID) column lists {player.id}{' '}
                  will appear here with its full title record.
                </p>
              </div>
            )}

            <DeedDrawer
              property={selectedDeed}
              onClose={closeDrawer}
              onSwitchPlayer={switchPlayerFromDrawer}
            />
          </section>
        </>
      )}
    </>
  )
}

function SafeCard({
  icon,
  label,
  sublabel,
  value,
  notes,
  badge,
}: {
  icon: ReactNode
  label: string
  sublabel: string
  value: string
  notes: string[]
  badge?: ReactNode
}) {
  return (
    <div className="flex flex-col gap-5 bg-background p-5">
      <dt className="flex items-start gap-3">
        <span
          aria-hidden="true"
          className="grid h-9 w-9 shrink-0 place-items-center rounded-md border border-border bg-secondary/50 text-accent"
        >
          {icon}
        </span>
        <span>
          <span className="block text-sm font-medium text-foreground">{label}</span>
          <span className="label-mono mt-0.5 block">{sublabel}</span>
        </span>
      </dt>
      <dd>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="font-mono text-[30px] font-medium leading-none tracking-tight tabular-nums">
            {value}
          </p>
          {badge}
        </div>
        {notes.map((note) => (
          <p key={note} className="mt-2.5 text-[13px] leading-relaxed text-muted-foreground">
            {note}
          </p>
        ))}
      </dd>
    </div>
  )
}

function MiniStat({ label, value, note }: { label: string; value: string; note: string }) {
  return (
    <div className="bg-background px-5 py-3.5">
      <dt className="label-mono">{label}</dt>
      <dd className="mt-1.5 font-mono text-lg font-medium leading-none tabular-nums">{value}</dd>
      <dd className="mt-1.5 text-xs leading-snug text-muted-foreground">{note}</dd>
    </div>
  )
}
