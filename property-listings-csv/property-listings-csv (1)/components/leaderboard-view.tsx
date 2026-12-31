'use client'

import { useState } from 'react'
import { Award, MapPin, RefreshCw } from 'lucide-react'
import { cn } from '@/lib/utils'
import {
  LEADERBOARD_TABS,
  formatCC,
  formatCSharp,
  mintBadgeLabel,
  playerHandle,
  sortPlayers,
  type LeaderboardMetric,
} from '@/lib/player-dashboard'
import { usePlayerDashboard } from '@/lib/use-player-dashboard'
import { LuckySpinBanner } from './lucky-spin-banner'
import { Tabs, type TabItem } from './tabs'

const METRIC_LABELS: Record<LeaderboardMetric, string> = {
  liquid: 'C$ Liquid',
  assets: 'C$ Total Assets',
  cc: 'Lifetime CC',
}

const METRIC_NOTES: Record<LeaderboardMetric, string> = {
  liquid: 'Ranked by unspent Chill Dollars sitting in each safe (Liquid C$ Balance).',
  assets:
    'Ranked by Liquid C$ Balance plus Total Mineral Asset Value and Property Asset Value — everything a collector owns.',
  cc: 'Ranked by Chill Coins collected over a lifetime. CC is prestige only: it never changes your ladder rung or tax bracket.',
}

const TABS: TabItem<LeaderboardMetric>[] = LEADERBOARD_TABS

function initials(name: string) {
  return name
    .split(' ')
    .filter(Boolean)
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()
}

export function LeaderboardView() {
  const { players, error, isLoading, refresh } = usePlayerDashboard()
  const [metric, setMetric] = useState<LeaderboardMetric>('liquid')

  const ranked = sortPlayers(players, metric)
  const ladderLeader = sortPlayers(players, 'assets')[0]
  const liquidLeader = sortPlayers(players, 'liquid')[0]
  const ccLeader = sortPlayers(players, 'cc')[0]

  const stats = ladderLeader
    ? [
        {
          label: 'Top of the ladder',
          value: ladderLeader.name,
          note: `${formatCSharp(ladderLeader.totalAssets)} total assets · ${ladderLeader.id}`,
        },
        {
          label: 'Biggest liquid safe',
          value: liquidLeader.name,
          note: `${formatCSharp(liquidLeader.liquid)} liquid C$ · ${liquidLeader.id}`,
        },
        {
          label: 'Most lifetime CC',
          value: formatCC(ccLeader.lifetimeCC),
          note: `${ccLeader.name} · ${ccLeader.id}`,
        },
      ]
    : []

  const metricCellClass = (column: LeaderboardMetric) =>
    cn(
      'whitespace-nowrap px-2 py-3.5 text-right font-mono text-sm tabular-nums',
      column === metric ? 'bg-accent/[0.06] font-medium text-foreground' : 'text-muted-foreground',
    )

  return (
    <>
      <section className="mx-auto max-w-6xl px-6 pb-2 pt-14 sm:pt-20">
        <p className="eyebrow">The ladder · Live Player_Dashboard</p>
        <h1 className="mt-5 max-w-4xl text-balance text-[2.75rem] font-semibold leading-[0.95] tracking-[-0.035em] sm:text-6xl lg:text-7xl">
          Chill Walk leaderboard<span className="text-accent">.</span>
        </h1>
        <p className="mt-6 max-w-2xl text-pretty text-base leading-relaxed text-muted-foreground sm:text-lg">
          Every collector on the live Player_Dashboard sheet, ranked as the sheet changes. Switch
          tabs to re-rank by liquid C$, total C$ assets or lifetime Chill Coins — no rebuild
          needed.
        </p>
      </section>

      {isLoading && players.length === 0 && (
        <section aria-label="Leaderboard status" className="mx-auto mt-10 max-w-6xl px-6">
          <p
            role="status"
            className="rounded-lg border border-dashed border-border bg-secondary/30 px-6 py-14 text-center text-sm text-muted-foreground"
          >
            Loading the ladder from the live Player_Dashboard sheet…
          </p>
        </section>
      )}

      {error && players.length === 0 && (
        <section aria-label="Leaderboard status" className="mx-auto mt-10 max-w-6xl px-6">
          <div
            role="alert"
            className="flex flex-col items-start gap-3 rounded-lg border border-destructive/40 bg-destructive/10 px-4 py-4 text-sm sm:flex-row sm:items-center sm:justify-between"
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
        </section>
      )}

      {players.length > 0 && (
        <>
          <section aria-label="Leaderboard highlights" className="mx-auto mt-10 max-w-6xl px-6">
            <dl className="grid grid-cols-1 gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-3">
              {stats.map((stat) => (
                <div key={stat.label} className="bg-background px-5 py-4.5">
                  <dt className="label-mono">{stat.label}</dt>
                  <dd className="mt-2 truncate font-mono text-[26px] font-medium leading-none tracking-tight tabular-nums sm:text-[30px]">
                    {stat.value}
                  </dd>
                  <dd className="mt-2.5 text-[13px] leading-snug text-muted-foreground">
                    {stat.note}
                  </dd>
                </div>
              ))}
            </dl>
          </section>

          <LuckySpinBanner />

          <section aria-labelledby="board-title" className="mx-auto mt-10 max-w-6xl px-6">
            <div className="overflow-hidden rounded-lg border border-border bg-secondary/35">
              <div className="flex flex-col gap-4 border-b border-border p-4 sm:p-5 lg:flex-row lg:items-end lg:justify-between">
                <div>
                  <p className="eyebrow">Ladder board · {players.length} collectors</p>
                  <h2
                    id="board-title"
                    className="mt-2 text-xl font-semibold tracking-tight sm:text-2xl"
                  >
                    Ranked by {METRIC_LABELS[metric]}
                  </h2>
                  <p className="mt-1.5 max-w-xl text-[13px] leading-relaxed text-muted-foreground">
                    {METRIC_NOTES[metric]}
                  </p>
                </div>
                <Tabs
                  tabs={TABS}
                  active={metric}
                  onChange={setMetric}
                  ariaLabel="Leaderboard metric"
                  idPrefix="leaderboard"
                  panelId="leaderboard-panel"
                  size="sm"
                />
              </div>

              <div
                role="tabpanel"
                id="leaderboard-panel"
                aria-labelledby={`leaderboard-${metric}`}
                tabIndex={0}
                className="overflow-x-auto focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent"
              >
                <table className="w-full min-w-[700px] border-collapse text-left">
                  <caption className="sr-only">
                    Collectors ranked by {METRIC_LABELS[metric]} from the live Player_Dashboard
                    sheet, with Mint Prestige Badge, Player since origin tag, liquid C$, total
                    assets and lifetime CC.
                  </caption>
                  <thead>
                    <tr className="border-b border-border font-mono text-[9.5px] uppercase tracking-[0.14em] text-muted-foreground">
                      <th scope="col" className="w-10 px-3 py-3 font-medium">
                        #
                      </th>
                      <th scope="col" className="px-2 py-3 font-medium">
                        Collector
                      </th>
                      <th
                        scope="col"
                        aria-sort={metric === 'liquid' ? 'descending' : undefined}
                        className={cn(
                          'px-2 py-3 text-right font-medium',
                          metric === 'liquid' && 'text-accent',
                        )}
                      >
                        C$ Liquid
                      </th>
                      <th
                        scope="col"
                        aria-sort={metric === 'assets' ? 'descending' : undefined}
                        className={cn(
                          'px-2 py-3 text-right font-medium',
                          metric === 'assets' && 'text-accent',
                        )}
                      >
                        C$ Total Assets
                      </th>
                      <th
                        scope="col"
                        aria-sort={metric === 'cc' ? 'descending' : undefined}
                        className={cn(
                          'px-2 py-3 text-right font-medium',
                          metric === 'cc' && 'text-accent',
                        )}
                      >
                        Lifetime CC
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {ranked.map((player, index) => {
                      const badge = mintBadgeLabel(player.badge)
                      return (
                        <tr key={player.id} className="border-b border-border/60 last:border-0">
                          <td className="px-3 py-3.5 font-mono text-sm tabular-nums text-muted-foreground">
                            {index + 1}
                          </td>
                          <td className="px-2 py-3.5">
                            <div className="flex items-center gap-3">
                              <span
                                aria-hidden="true"
                                className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-border bg-background/40 font-mono text-[9.5px] font-medium text-muted-foreground"
                              >
                                {initials(player.name)}
                              </span>
                              <div className="min-w-0">
                                <p className="truncate text-sm font-medium leading-snug text-foreground">
                                  {player.name}
                                </p>
                                <p className="mt-0.5 truncate font-mono text-[10px] tracking-[0.04em] text-muted-foreground">
                                  {playerHandle(player)} · {player.id}
                                </p>
                                {(badge || player.since) && (
                                  <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                                    {badge && (
                                      <span className="inline-flex items-center gap-1 rounded-sm border border-accent/40 bg-accent/10 px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.1em] text-accent">
                                        <Award aria-hidden="true" className="h-3 w-3" />
                                        <span className="sr-only">Mint Prestige Badge </span>
                                        {badge}
                                      </span>
                                    )}
                                    {player.since && (
                                      <span className="inline-flex items-center gap-1 rounded-sm border border-border bg-background/30 px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.1em] text-muted-foreground">
                                        <MapPin aria-hidden="true" className="h-3 w-3" />
                                        <span className="sr-only">Player since </span>
                                        {player.since}
                                      </span>
                                    )}
                                  </div>
                                )}
                              </div>
                            </div>
                          </td>
                          <td className={metricCellClass('liquid')}>
                            {formatCSharp(player.liquid)}
                          </td>
                          <td className={metricCellClass('assets')}>
                            {formatCSharp(player.totalAssets)}
                          </td>
                          <td className={metricCellClass('cc')}>{formatCC(player.lifetimeCC)}</td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>

              <p className="border-t border-border px-4 py-3 text-xs leading-relaxed text-muted-foreground sm:px-5">
                C$ total assets — Liquid C$ Balance plus Total Mineral Asset Value and Property
                Asset Value — set the C$ ladder. CC is lifetime Chill Coins collected: it ranks
                the CC board but never changes your ladder rung or bracket. Data is read from the
                published Player_Dashboard sheet in your browser, so sheet edits appear on the
                next refresh; empty placeholder rows (P040 onward) are ignored.
              </p>
            </div>
          </section>
        </>
      )}
    </>
  )
}
