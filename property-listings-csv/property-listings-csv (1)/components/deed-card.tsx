import { cn } from '@/lib/utils'
import { formatCoins, formatRent, type Property } from '@/lib/property-meta'
import { DeedArtwork } from './deed-artwork'

interface DeedCardProps {
  property: Property
  selected: boolean
  onSelect: (id: string) => void
  eager?: boolean
}

export function DeedCard({ property, selected, onSelect, eager = false }: DeedCardProps) {
  return (
    <button
      type="button"
      onClick={() => onSelect(property.id)}
      aria-haspopup="dialog"
      aria-label={`${property.address} — ${property.id}, ${property.type}, ${property.rarity}, ${formatCoins(
        property.price,
      )}, rent ${formatRent(property.weeklyRent)} a week, owner ${
        property.owner || 'unclaimed'
      }. Open title record.`}
      className={cn(
        'group relative block w-full cursor-pointer overflow-hidden rounded-[10px] text-left shadow-[0_1px_0_oklch(0_0_0/0.3),0_12px_26px_-16px_oklch(0_0_0/0.75)] transition duration-200 ease-out hover:-translate-y-1 hover:shadow-[0_1px_0_oklch(0_0_0/0.3),0_24px_36px_-18px_oklch(0_0_0/0.8)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
        selected && 'outline-2 outline-offset-2 outline-accent',
      )}
    >
      <DeedArtwork property={property} eager={eager} />
    </button>
  )
}
