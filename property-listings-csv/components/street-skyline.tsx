'use client'

import { useEffect, useRef } from 'react'
import { cn } from '@/lib/utils'
import {
  RARITY_PIPS,
  ZONES,
  formatCoins,
  formatRent,
  type ColourSet,
  type Property,
} from '@/lib/property-meta'

const BAR_MIN = 34
const BAR_MAX = 128
const PRICE_FLOOR = 100
const PRICE_CEIL = 250

function barHeight(price: number) {
  const ratio = Math.min(1, Math.max(0, (price - PRICE_FLOOR) / (PRICE_CEIL - PRICE_FLOOR)))
  return Math.round(BAR_MIN + ratio * (BAR_MAX - BAR_MIN))
}

interface StreetSkylineProps {
  properties: Property[]
  sets: ColourSet[]
  selectedId: string | null
  onSelect: (id: string) => void
}

export function StreetSkyline({ properties, sets, selectedId, onSelect }: StreetSkylineProps) {
  const scrollerRef = useRef<HTMLDivElement>(null)
  const itemsRef = useRef(new Map<string, HTMLButtonElement>())

  useEffect(() => {
    if (!selectedId) return
    const scroller = scrollerRef.current
    const item = itemsRef.current.get(selectedId)
    if (!scroller || !item) return
    const target = item.offsetLeft - scroller.clientWidth / 2 + item.clientWidth / 2
    scroller.scrollTo({ left: Math.max(0, target), behavior: 'smooth' })
  }, [selectedId])

  return (
    <section aria-labelledby="street-title" className="mt-14 border-y border-border bg-secondary/25">
      <div className="mx-auto max-w-6xl px-6 pt-10">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="eyebrow">The street</p>
            <h2
              id="street-title"
              className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl"
            >
              Robert St, number by number
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
            Bar height tracks the price. Colour is the set. The pips are rarity — one for Common
            up to four for Epic. Pick any deed.
          </p>
        </div>

        <ul className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2">
          {sets.map((set) => (
            <li
              key={set.id}
              className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground"
            >
              <span
                aria-hidden="true"
                className={cn('h-2 w-2 rounded-[2px]', ZONES[set.id].dot)}
              />
              {set.name} · {set.colour} · {set.count}
            </li>
          ))}
        </ul>
      </div>

      <div ref={scrollerRef} className="street-scroll mt-6 overflow-x-auto pb-9">
        <ol className="relative flex w-max items-end px-6" aria-label="Deeds along Robert St">
          {properties.map((property) => {
            const selected = property.id === selectedId
            const pips = RARITY_PIPS[property.rarity]
            return (
              <li key={property.id}>
                <button
                  type="button"
                  ref={(node) => {
                    if (node) itemsRef.current.set(property.id, node)
                    else itemsRef.current.delete(property.id)
                  }}
                  onClick={() => onSelect(property.id)}
                  aria-haspopup="dialog"
                  aria-label={`${property.address}: ${property.zoneName} set, ${property.rarity}, ${formatCoins(
                    property.price,
                  )}, rent ${formatRent(property.weeklyRent)} a week`}
                  className="group flex w-9 cursor-pointer flex-col items-center focus-visible:outline-none"
                >
                  <span
                    aria-hidden="true"
                    style={{ height: barHeight(property.price) }}
                    className={cn(
                      'relative block w-8 rounded-t-[3px] transition-[transform,filter] duration-200 ease-out group-hover:-translate-y-1 group-hover:brightness-110 group-focus-visible:-translate-y-1',
                      ZONES[property.zoneId].bar,
                      selected && 'outline-2 outline-offset-2 outline-foreground',
                    )}
                  >
                    <span className="absolute inset-x-0 top-1.5 flex justify-center gap-[3px]">
                      {[1, 2, 3, 4].map((pip) => (
                        <span
                          key={pip}
                          className={cn(
                            'h-1 w-1 rounded-[1px] bg-card-foreground',
                            pip > pips && 'bg-card-foreground/25',
                          )}
                        />
                      ))}
                    </span>
                  </span>
                  <span
                    className={cn(
                      'flex h-8 w-full flex-col items-center gap-[3px] border-t-2 border-foreground/15 pt-1.5 font-mono leading-none transition-colors',
                      selected ? 'text-accent' : 'text-foreground/65 group-hover:text-foreground',
                    )}
                  >
                    <span className="flex h-2 items-center text-[8.5px] opacity-55">
                      {property.lot ? `${property.lot}/` : ''}
                    </span>
                    <span className="text-[10px] tabular-nums">{property.houseNumber}</span>
                  </span>
                </button>
              </li>
            )
          })}
        </ol>
      </div>
    </section>
  )
}
