import { Building2, House, Trees, Warehouse, type LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'
import {
  ZONES,
  formatCoins,
  formatRent,
  formatWeeks,
  paybackWeeks,
  propertyFacts,
  type Property,
  type PropertyType,
} from '@/lib/property-meta'
import { RarityMeter } from './rarity-meter'

const TYPE_ICONS: Record<PropertyType, LucideIcon> = {
  Unit: Building2,
  House: House,
  Townhouse: Warehouse,
  Land: Trees,
}

interface DeedCardProps {
  property: Property
  selected: boolean
  onSelect: (id: string) => void
}

export function DeedCard({ property, selected, onSelect }: DeedCardProps) {
  const Icon = TYPE_ICONS[property.type]
  const zone = ZONES[property.zoneId]
  const facts = propertyFacts(property)

  return (
    <button
      type="button"
      onClick={() => onSelect(property.id)}
      aria-haspopup="dialog"
      className={cn(
        'group relative flex h-full w-full cursor-pointer flex-col overflow-hidden rounded-lg bg-card text-left text-card-foreground shadow-[0_1px_0_oklch(0_0_0/0.25),0_10px_24px_-16px_oklch(0_0_0/0.65)] transition duration-200 ease-out hover:-translate-y-1 hover:shadow-[0_1px_0_oklch(0_0_0/0.25),0_22px_34px_-18px_oklch(0_0_0/0.75)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
        selected && 'outline-2 outline-offset-2 outline-accent',
      )}
    >
      <span
        className={cn(
          'flex h-8 items-center justify-between px-4 font-mono text-[9.5px] font-medium uppercase tracking-[0.16em] text-card-foreground/85',
          zone.bar,
        )}
      >
        <span>{zone.name}</span>
        <span>{property.id}</span>
      </span>

      <span className="flex flex-1 flex-col px-4 pb-4 pt-3.5">
        <span className="flex items-start justify-between gap-3">
          <span className="text-[19px] font-semibold leading-tight tracking-tight text-balance">
            {property.address}
          </span>
          <Icon aria-hidden="true" strokeWidth={1.75} className="mt-0.5 h-[18px] w-[18px] shrink-0 text-card-foreground/50" />
        </span>

        <span className="mt-1.5 flex flex-wrap items-center gap-x-1.5 font-mono text-[10px] uppercase tracking-[0.08em] text-card-foreground/55">
          <span>{property.type}</span>
          {facts && (
            <>
              <span aria-hidden="true">·</span>
              <span>{facts}</span>
            </>
          )}
          {property.estimated && <span>(est.)</span>}
        </span>

        <span
          aria-hidden="true"
          className="my-3.5 block border-t border-dashed border-card-foreground/20"
        />

        <span className="mt-auto flex items-end justify-between gap-3">
          <span className="block">
            <span className="block font-mono text-[9px] uppercase tracking-[0.16em] text-card-foreground/50">
              Price
            </span>
            <span className="mt-1 block font-mono text-[22px] font-semibold leading-none tabular-nums">
              {formatCoins(property.price)}
            </span>
          </span>
          <span className="block text-right">
            <span className="block font-mono text-[9px] uppercase tracking-[0.16em] text-card-foreground/50">
              Rent / wk
            </span>
            <span className="mt-1 block font-mono text-[15px] font-semibold leading-none tabular-nums">
              {formatRent(property.weeklyRent)}
            </span>
          </span>
        </span>

        <span className="mt-3.5 flex items-center justify-between gap-3 border-t border-card-foreground/12 pt-3">
          <RarityMeter rarity={property.rarity} />
          <span className="font-mono text-[9.5px] uppercase tracking-[0.1em] text-card-foreground/55">
            Break-even {formatWeeks(paybackWeeks(property))}
          </span>
        </span>
      </span>
    </button>
  )
}
