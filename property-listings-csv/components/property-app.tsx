'use client'

import { useCallback, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { formatCoins, formatRent, formatWeeks, type Property } from '@/lib/property-meta'
import type { RegisterSummary } from '@/lib/properties'
import { Exchange } from './exchange'
import { LeaderboardView } from './leaderboard-view'
import { PortfolioView } from './portfolio-view'
import { SiteHeader, type RegisterView } from './site-header'

interface PropertyAppProps {
  properties: Property[]
  summary: RegisterSummary
  initialView: RegisterView
}

const VIEW_PATHS: Record<RegisterView, string> = {
  street: '/street',
  portfolio: '/portfolio',
  leaderboard: '/leaderboard',
}

export function PropertyApp({ properties, summary, initialView }: PropertyAppProps) {
  const router = useRouter()
  const view = initialView

  const ownedCount = properties.filter(
    (property) => property.owner !== '' || property.status.toLowerCase() === 'owned',
  ).length
  const availableCount = summary.count - ownedCount

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [view])

  const changeView = useCallback(
    (next: RegisterView) => {
      if (next === view) return
      router.push(VIEW_PATHS[next])
    },
    [router, view],
  )

  const stats = [
    {
      label: 'Deeds on the register',
      value: String(summary.count),
      note: `${ownedCount} owned · ${availableCount} available · Robert St, Drop 1`,
    },
    {
      label: 'Buy the whole street',
      value: formatCoins(summary.buyIn),
      note: `Average ${formatCoins(Math.round(summary.averagePrice))} per deed`,
    },
    {
      label: 'Rent at base rate',
      value: formatRent(summary.weeklyRent),
      note: `${formatRent(summary.bonusRent)} a week once every set is complete`,
    },
    {
      label: 'Break-even',
      value: formatWeeks(summary.payback),
      note: `${formatWeeks(summary.bonusPayback)} inside a complete colour set`,
    },
  ]

  return (
    <div id="top" className="min-h-screen">
      <SiteHeader view={view} onViewChange={changeView} />

      <main>
        <div
          role="tabpanel"
          id="view-panel"
          aria-labelledby={`view-${view}`}
          tabIndex={-1}
        >
          {view === 'street' && (
            <>
              <section className="mx-auto max-w-6xl px-6 pb-2 pt-14 sm:pt-20">
                <p className="eyebrow">Robert St · Drop 1 · Labrador</p>
                <h1 className="mt-5 max-w-4xl text-balance text-[2.75rem] font-semibold leading-[0.95] tracking-[-0.035em] sm:text-6xl lg:text-7xl">
                  Thirty-nine deeds on one street<span className="text-accent">.</span>
                </h1>
                <p className="mt-6 max-w-2xl text-pretty text-base leading-relaxed text-muted-foreground sm:text-lg">
                  The full register for the Robert St drop — price, weekly rent, real-world value
                  and rarity, read straight from the MCW master backend. Every deed is priced at
                  twenty weeks&apos; rent; complete a colour set and that rent doubles.
                </p>
              </section>

              <section aria-label="Register summary" className="mx-auto mt-10 max-w-6xl px-6">
                <dl className="grid grid-cols-1 gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-2 lg:grid-cols-4">
                  {stats.map((stat) => (
                    <div key={stat.label} className="bg-background px-5 py-4.5">
                      <dt className="label-mono">{stat.label}</dt>
                      <dd className="mt-2 font-mono text-[30px] font-medium leading-none tracking-tight tabular-nums">
                        {stat.value}
                      </dd>
                      <dd className="mt-2.5 text-[13px] leading-snug text-muted-foreground">
                        {stat.note}
                      </dd>
                    </div>
                  ))}
                </dl>
              </section>

              <Exchange properties={properties} onOpenPortfolio={() => changeView('portfolio')} />
            </>
          )}

          {view === 'portfolio' && <PortfolioView properties={properties} />}
          {view === 'leaderboard' && <LeaderboardView />}
        </div>
      </main>

      <footer className="mt-20 border-t border-border">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-6 py-7 font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>MCW Master Backend · Properties</p>
          <p>
            Robert St, Labrador · Drop 1 · {summary.count} titles · {ownedCount} owned
          </p>
        </div>
      </footer>
    </div>
  )
}
