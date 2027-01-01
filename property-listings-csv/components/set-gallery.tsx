'use client'

import { ArrowDown } from 'lucide-react'
import { cn } from '@/lib/utils'
import {
  RARITY_ORDER,
  ZONES,
  formatCoins,
  formatRent,
  type ColourSet,
  type Rarity,
  type ZoneId,
} from '@/lib/property-meta'

const RARITY_FILL: Record<Rarity, string> = {
  Common: 'bg-foreground/25',
  Uncommon: 'bg-foreground/45',
  Rare: 'bg-foreground/70',
  Epic: 'bg-foreground',
}

interface SetGalleryProps {
  sets: ColourSet[]
  activeZone: ZoneId | 'all'
  onView: (zone: ZoneId) => void
}

export function SetGallery({ sets, activeZone, onView }: SetGalleryProps) {
  return (
    <section aria-labelledby="sets-title" className="mx-auto mt-16 max-w-6xl px-6">
      <div className="max-w-2xl">
        <p className="eyebrow">The colour sets</p>
        <h2 id="sets-title" className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
          Three sets, one bonus rule
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          Hold every deed in a set and its weekly rent doubles. Here is what each set costs to buy
          outright and what it pays once the multiplier switches on.
        </p>
      </div>

      <div className="mt-8 grid gap-4 lg:grid-cols-3">
        {sets.map((set) => {
          const zone = ZONES[set.id]
          const spread = RARITY_ORDER.filter((rarity) => set.rarityCounts[rarity] > 0)
          const isActive = activeZone === set.id

          return (
            <article
              key={set.id}
              className="flex flex-col overflow-hidden rounded-lg border border-border bg-secondary/45"
            >
              <div className={cn('h-2.5 w-full', zone.bar)} />
              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-xl font-semibold tracking-tight">{set.name}</h3>
                    <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
                      {set.colour} · {set.count} deeds · Robert St
                    </p>
                  </div>
                  <span className="shrink-0 rounded-sm border border-accent/45 px-2 py-1 font-mono text-[10.5px] font-medium uppercase tracking-[0.1em] text-accent">
                    {set.multiplier}× bonus
                  </span>
                </div>

                <dl className="mt-5 grid grid-cols-3 gap-4 border-t border-border pt-4">
                  <div>
                    <dt className="label-mono">Buy-in</dt>
                    <dd className="mt-1.5 font-mono text-lg font-medium tabular-nums">
                      {formatCoins(set.buyIn)}
                    </dd>
                  </div>
                  <div>
                    <dt className="label-mono">Rent / wk</dt>
                    <dd className="mt-1.5 font-mono text-lg tabular-nums">
                      {formatRent(set.weeklyRent)}
                    </dd>
                  </div>
                  <div>
                    <dt className="label-mono">At {set.multiplier}×</dt>
                    <dd className="mt-1.5 font-mono text-lg font-medium tabular-nums text-accent">
                      {formatRent(set.bonusRent)}
                    </dd>
                  </div>
                </dl>

                <div className="mt-5">
                  <p className="label-mono">Rarity spread</p>
                  <div className="mt-2 flex h-1.5 gap-px overflow-hidden rounded-full">
                    {spread.map((rarity) => (
                      <span
                        key={rarity}
                        style={{ flexGrow: set.rarityCounts[rarity] }}
                        className={cn('h-full', RARITY_FILL[rarity])}
                      />
                    ))}
                  </div>
                  <p className="mt-2 font-mono text-[10px] text-muted-foreground">
                    {spread.map((rarity) => `${set.rarityCounts[rarity]} ${rarity}`).join(' · ')}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onView(set.id)}
                  className={cn(
                    'mt-6 inline-flex h-9 cursor-pointer items-center gap-2 self-start rounded-md border px-3.5 text-[13px] font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
                    isActive
                      ? 'border-accent/60 bg-accent/10 text-accent'
                      : 'border-border text-foreground hover:border-foreground/40 hover:bg-foreground/5',
                  )}
                >
                  {isActive ? 'Filtered in the register' : 'See them in the register'}
                  <ArrowDown aria-hidden="true" className="h-3.5 w-3.5" />
                </button>
              </div>
            </article>
          )
        })}
      </div>
    </section>
  )
}
