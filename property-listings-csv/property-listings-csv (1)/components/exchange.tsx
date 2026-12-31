'use client'

import { useCallback, useMemo, useState, type ReactNode } from 'react'
import { ChevronDown, Search } from 'lucide-react'
import { cn } from '@/lib/utils'
import {
  RARITY_ORDER,
  SORT_OPTIONS,
  ZONE_ORDER,
  ZONES,
  buildSets,
  sortProperties,
  type Property,
  type Rarity,
  type SortKey,
  type ZoneId,
} from '@/lib/property-meta'
import { DeedCard } from './deed-card'
import { DeedDrawer } from './deed-drawer'
import { SetGallery } from './set-gallery'
import { StreetSkyline } from './street-skyline'

const ALL = 'all' as const

export function Exchange({
  properties,
  onOpenPortfolio,
}: {
  properties: Property[]
  onOpenPortfolio?: () => void
}) {
  const sets = useMemo(() => buildSets(properties), [properties])
  const [query, setQuery] = useState('')
  const [rarity, setRarity] = useState<Rarity | typeof ALL>(ALL)
  const [zone, setZone] = useState<ZoneId | typeof ALL>(ALL)
  const [sort, setSort] = useState<SortKey>('street')
  const [selectedId, setSelectedId] = useState<string | null>(null)

  const rarityCounts = useMemo(() => {
    const counts: Record<Rarity, number> = { Common: 0, Uncommon: 0, Rare: 0, Epic: 0 }
    for (const property of properties) counts[property.rarity] += 1
    return counts
  }, [properties])

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase()
    const filtered = properties.filter((property) => {
      if (rarity !== ALL && property.rarity !== rarity) return false
      if (zone !== ALL && property.zoneId !== zone) return false
      if (!needle) return true
      return [
        property.id,
        property.address,
        property.street,
        property.suburb,
        property.type,
        property.zoneName,
        property.zoneColour,
        property.details,
        property.realValue,
      ].some((value) => value.toLowerCase().includes(needle))
    })
    return sortProperties(filtered, sort)
  }, [properties, query, rarity, zone, sort])

  const selected = selectedId
    ? (properties.find((property) => property.id === selectedId) ?? null)
    : null
  const filtersActive = query.trim() !== '' || rarity !== ALL || zone !== ALL

  const clearFilters = useCallback(() => {
    setQuery('')
    setRarity(ALL)
    setZone(ALL)
  }, [])

  const closeDrawer = useCallback(() => setSelectedId(null), [])

  const showZoneInRegister = (id: ZoneId) => {
    setZone((current) => (current === id ? ALL : id))
    requestAnimationFrame(() => {
      document.getElementById('register')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    })
  }

  return (
    <>
      <StreetSkyline
        properties={properties}
        sets={sets}
        selectedId={selectedId}
        onSelect={setSelectedId}
      />

      <SetGallery sets={sets} activeZone={zone} onView={showZoneInRegister} />

      <section
        id="register"
        aria-labelledby="register-title"
        className="mx-auto mt-20 max-w-6xl scroll-mt-32 px-6"
      >
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow">The register</p>
            <h2 id="register-title" className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
              All thirty-nine deeds
            </h2>
          </div>
          <p
            role="status"
            aria-live="polite"
            className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-muted-foreground"
          >
            Showing {visible.length} of {properties.length}
          </p>
        </div>

        <div className="mt-6 rounded-lg border border-border bg-secondary/40 p-3 sm:p-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
            <div className="relative min-w-0 flex-1">
              <label htmlFor="deed-search" className="sr-only">
                Search deeds by address, ID, type or set
              </label>
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
              />
              <input
                id="deed-search"
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search address, ID, type or set"
                autoComplete="off"
                className="h-10 w-full rounded-md border border-input bg-background/70 pl-9 pr-3 text-sm text-foreground transition placeholder:text-muted-foreground hover:border-foreground/35 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent"
              />
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <SelectControl
                id="filter-set"
                label="Filter by colour set"
                value={zone}
                onChange={(value) => setZone(value as ZoneId | typeof ALL)}
              >
                <option value={ALL}>All colour sets</option>
                {ZONE_ORDER.map((id) => (
                  <option key={id} value={id}>
                    {ZONES[id].name} ({ZONES[id].colour})
                  </option>
                ))}
              </SelectControl>

              <SelectControl
                id="sort-deeds"
                label="Sort deeds"
                value={sort}
                onChange={(value) => setSort(value as SortKey)}
              >
                {SORT_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </SelectControl>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-border pt-3">
            <span className="label-mono mr-1">Rarity</span>
            <Chip pressed={rarity === ALL} onClick={() => setRarity(ALL)}>
              All
              <ChipCount>{properties.length}</ChipCount>
            </Chip>
            {RARITY_ORDER.map((tier) => (
              <Chip
                key={tier}
                pressed={rarity === tier}
                onClick={() => setRarity((current) => (current === tier ? ALL : tier))}
              >
                {tier}
                <ChipCount>{rarityCounts[tier]}</ChipCount>
              </Chip>
            ))}
            {filtersActive && (
              <button
                type="button"
                onClick={clearFilters}
                className="ml-auto cursor-pointer rounded-sm px-2 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground transition hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                Clear filters
              </button>
            )}
          </div>
        </div>

        {visible.length > 0 ? (
          <ul className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {visible.map((property, index) => (
              <li key={property.id} className="flex">
                <DeedCard
                  property={property}
                  selected={selectedId === property.id}
                  onSelect={setSelectedId}
                  eager={index < 6}
                />
              </li>
            ))}
          </ul>
        ) : (
          <div className="mt-6 rounded-lg border border-dashed border-border px-6 py-16 text-center">
            <p className="text-base font-medium">No deeds match those filters.</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Try another rarity, colour set or search term.
            </p>
            <button
              type="button"
              onClick={clearFilters}
              className="mt-5 inline-flex h-9 cursor-pointer items-center rounded-md border border-border px-3.5 text-[13px] font-medium transition hover:border-foreground/40 hover:bg-foreground/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              Clear all filters
            </button>
          </div>
        )}
      </section>

      <DeedDrawer property={selected} onClose={closeDrawer} onSwitchPlayer={onOpenPortfolio} />
    </>
  )
}

function Chip({
  pressed,
  onClick,
  children,
}: {
  pressed: boolean
  onClick: () => void
  children: ReactNode
}) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      className={cn(
        'inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border px-3 text-xs font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
        pressed
          ? 'border-foreground bg-foreground text-background'
          : 'border-border text-muted-foreground hover:border-foreground/40 hover:text-foreground',
      )}
    >
      {children}
    </button>
  )
}

function ChipCount({ children }: { children: ReactNode }) {
  return <span className="font-mono text-[10px] tabular-nums opacity-65">{children}</span>
}

function SelectControl({
  id,
  label,
  value,
  onChange,
  children,
}: {
  id: string
  label: string
  value: string
  onChange: (value: string) => void
  children: ReactNode
}) {
  return (
    <div className="relative">
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <select
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-10 w-full cursor-pointer appearance-none rounded-md border border-input bg-background/70 pl-3 pr-9 text-sm text-foreground transition hover:border-foreground/35 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent sm:w-auto"
      >
        {children}
      </select>
      <ChevronDown
        aria-hidden="true"
        className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
      />
    </div>
  )
}
