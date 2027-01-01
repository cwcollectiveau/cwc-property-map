import { Bath, BedDouble, Car } from 'lucide-react'
import { cn } from '@/lib/utils'
import {
  ZONES,
  cardImageFor,
  formatCoins,
  formatRent,
  propertyFacts,
  usesCustomPhoto,
  type Property,
} from '@/lib/property-meta'
import { RarityMeter } from './rarity-meter'

interface DeedArtworkProps {
  property: Property
  className?: string
  /** Set for the first screenful of cards so the artwork is painted eagerly. */
  eager?: boolean
}

const SPEC_FIELDS = [
  { key: 'beds', Icon: BedDouble },
  { key: 'baths', Icon: Bath },
  { key: 'cars', Icon: Car },
] as const

function PropertySpecs({ property }: { property: Property }) {
  const specs = SPEC_FIELDS.flatMap(({ key, Icon }) => {
    const value = property[key]
    return value == null ? [] : [{ key, value, Icon }]
  })
  if (specs.length === 0) return null
  return (
    <span className="art-specs">
      {specs.map(({ key, value, Icon }) => (
        <span key={key} className="art-spec">
          <Icon aria-hidden="true" className="art-spec-icon" strokeWidth={2.25} />
          <span className="tabular-nums">{value}</span>
        </span>
      ))}
    </span>
  )
}

export function DeedArtwork({ property, className, eager = false }: DeedArtworkProps) {
  const src = cardImageFor(property)
  const custom = usesCustomPhoto(property)
  const facts = propertyFacts(property)
  const factLine = facts ?? (property.type === 'Land' ? 'Vacant land' : 'Details not recorded')
  const hasSpecs = property.beds != null || property.baths != null || property.cars != null
  const bonusRent = property.weeklyRent * property.setMultiplier
  const owner = property.owner || 'Unclaimed'
  const zone = ZONES[property.zoneId]

  return (
    <span
      className={cn(
        'deed-art relative block aspect-[863/1152] w-full select-none overflow-hidden rounded-lg bg-secondary',
        className,
      )}
    >
      <img
        src={src}
        alt=""
        draggable={false}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        className="absolute inset-0 h-full w-full object-cover"
      />

      {custom ? (
        <>
          <span
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 block h-2/5 bg-[linear-gradient(to_top,oklch(0.2_0.02_55/0.78),transparent)]"
          />
          <span className="absolute inset-x-[6%] bottom-[4.5%] block rounded-md border border-parchment-ink/15 bg-card/95 px-3 pb-2.5 pt-2 text-card-foreground shadow-[0_12px_26px_-12px_oklch(0_0_0/0.65)]">
            <span className="flex items-start justify-between gap-2">
              <span className="art-photo-title block min-w-0 truncate">{property.address}</span>
              <RarityMeter rarity={property.rarity} tone="ink" className="shrink-0 pt-0.5" />
            </span>
            <span className="art-kicker mt-1 block truncate">
              {property.id} · {property.type} · {zone.colour} set
            </span>
            <span className="mt-0.5 flex min-w-0 items-center gap-1.5">
              {hasSpecs ? (
                <PropertySpecs property={property} />
              ) : (
                <span className="art-facts block truncate">{factLine}</span>
              )}
              {property.estimated && <span className="art-facts shrink-0">· est.</span>}
            </span>
            <span className="mt-1.5 flex items-end justify-between gap-3 border-t border-parchment-ink/15 pt-1.5">
              <span className="block">
                <span className="art-label block">Price</span>
                <span className="art-price mt-0.5 block tabular-nums">
                  {formatCoins(property.price)}
                </span>
              </span>
              <span className="block text-right">
                <span className="art-label block">Rent / wk</span>
                <span className="art-value block tabular-nums">
                  {formatRent(property.weeklyRent)}
                </span>
                <span className="art-bonus block tabular-nums">
                  {property.setMultiplier}× bonus {formatRent(bonusRent)}
                </span>
              </span>
            </span>
            <span className="art-owner mt-1 block truncate border-t border-parchment-ink/15 pt-1">
              Owner · {owner}
            </span>
          </span>
        </>
      ) : (
        <>
          <span className="absolute left-[18.5%] right-[21%] top-[66%] flex h-[7.4%] items-center justify-center">
            <span className="deed-ribbon-text block truncate">{property.address}</span>
          </span>

          <span className="absolute inset-x-[11.3%] bottom-[5%] top-[77.6%] flex flex-col">
            <span className="flex items-start justify-between gap-2">
              <span className="min-w-0">
                <span className="art-kicker block truncate">
                  {property.id} · {property.type}
                </span>
                <span className="mt-0.5 flex min-w-0 items-center gap-1.5">
                  {hasSpecs ? (
                    <PropertySpecs property={property} />
                  ) : (
                    <span className="art-facts block truncate">{factLine}</span>
                  )}
                  {property.estimated && <span className="art-facts shrink-0">· est.</span>}
                </span>
              </span>
              <RarityMeter rarity={property.rarity} tone="ink" className="shrink-0 pt-px" />
            </span>

            <span className="mt-auto block pl-[19%]">
              <span className="flex items-end justify-between gap-3">
                <span className="block">
                  <span className="art-label block">Price</span>
                  <span className="art-price mt-0.5 block tabular-nums">
                    {formatCoins(property.price)}
                  </span>
                </span>
                <span className="block text-right">
                  <span className="art-label block">Rent / wk</span>
                  <span className="art-value block tabular-nums">
                    {formatRent(property.weeklyRent)}
                  </span>
                  <span className="art-bonus block tabular-nums">
                    {property.setMultiplier}× bonus {formatRent(bonusRent)}
                  </span>
                </span>
              </span>
              <span className="art-owner mt-1 flex items-center justify-between gap-2 border-t border-parchment-ink/20 pt-1">
                <span className="min-w-0 truncate">Owner · {owner}</span>
                <span className="shrink-0">{zone.colour} set</span>
              </span>
            </span>
          </span>
        </>
      )}
    </span>
  )
}
