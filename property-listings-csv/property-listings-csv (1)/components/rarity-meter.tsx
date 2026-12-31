import { cn } from '@/lib/utils'
import { RARITY_PIPS, type Rarity } from '@/lib/property-meta'

interface RarityMeterProps {
  rarity: Rarity
  tone?: 'paper' | 'table' | 'ink'
  className?: string
}

export function RarityMeter({ rarity, tone = 'paper', className }: RarityMeterProps) {
  const pips = RARITY_PIPS[rarity]
  const filled =
    tone === 'ink'
      ? 'bg-parchment-ink'
      : tone === 'paper'
        ? 'bg-card-foreground'
        : 'bg-foreground'
  const empty =
    tone === 'ink'
      ? 'bg-parchment-ink/20'
      : tone === 'paper'
        ? 'bg-card-foreground/20'
        : 'bg-foreground/20'

  return (
    <span className={cn('inline-flex items-center gap-1.5', className)}>
      <span className="flex gap-[3px]" aria-hidden="true">
        {[1, 2, 3, 4].map((pip) => (
          <span
            key={pip}
            className={cn('h-1.5 w-1.5 rounded-[2px]', pip <= pips ? filled : empty)}
          />
        ))}
      </span>
      <span className="font-mono text-[9.5px] uppercase tracking-[0.14em]">{rarity}</span>
    </span>
  )
}
