'use client'

import { useEffect, useRef, type ReactNode } from 'react'
import { Bath, BedDouble, Car, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import {
  ZONES,
  formatCoins,
  formatRent,
  formatWeeks,
  paybackWeeks,
  type Property,
} from '@/lib/property-meta'
import { ClaimPanel } from './claim-panel'
import { DeedArtwork } from './deed-artwork'
import { RarityMeter } from './rarity-meter'

interface DeedDrawerProps {
  property: Property | null
  onClose: () => void
  onSwitchPlayer?: () => void
}

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

export function DeedDrawer({ property, onClose, onSwitchPlayer }: DeedDrawerProps) {
  const closeRef = useRef<HTMLButtonElement>(null)
  const dialogRef = useRef<HTMLDivElement>(null)
  const restoreFocusRef = useRef<HTMLElement | null>(null)

  useEffect(() => {
    if (!property) return
    restoreFocusRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null
    closeRef.current?.focus()

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose()
        return
      }
      if (event.key === 'Tab') {
        const focusables =
          dialogRef.current?.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR) ?? []
        if (focusables.length === 0) return
        const first = focusables[0]
        const last = focusables[focusables.length - 1]
        const active = document.activeElement
        const inside = dialogRef.current?.contains(active as Node | null) ?? false
        if (event.shiftKey) {
          if (!inside || active === first) {
            event.preventDefault()
            last.focus()
          }
        } else if (!inside || active === last) {
          event.preventDefault()
          first.focus()
        }
      }
    }
    document.addEventListener('keydown', handleKeyDown)

    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = previousOverflow
      restoreFocusRef.current?.focus()
    }
  }, [property, onClose])

  if (!property) return null

  const zone = ZONES[property.zoneId]
  const bonusRent = property.weeklyRent * property.setMultiplier
  const bonusPayback = property.price / bonusRent
  const measured = property.beds != null || property.baths != null || property.cars != null

  return (
    <div className="fixed inset-0 z-50">
      <div
        aria-hidden="true"
        onClick={onClose}
        className="absolute inset-0 bg-background/70 backdrop-blur-[3px] motion-safe:animate-in motion-safe:fade-in"
      />

      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="deed-title"
        className="absolute inset-x-0 bottom-0 max-h-[88dvh] overflow-y-auto overscroll-contain rounded-t-2xl bg-card text-card-foreground shadow-[0_-24px_60px_-12px_oklch(0_0_0/0.6)] motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-2 sm:inset-y-0 sm:left-auto sm:right-0 sm:h-full sm:max-h-none sm:w-[440px] sm:rounded-none sm:rounded-l-2xl sm:shadow-[-24px_0_60px_-12px_oklch(0_0_0/0.6)]"
      >
        <div className="sticky top-0 z-10">
          <div className={cn('h-2 w-full', zone.bar)} />
          <div className="flex items-center justify-between gap-3 border-b border-card-foreground/12 bg-card/95 px-5 py-2.5 backdrop-blur">
            <span className="flex items-center gap-2 font-mono text-[9.5px] font-medium uppercase tracking-[0.16em] text-card-foreground/65">
              <span aria-hidden="true" className={cn('h-2 w-2 rounded-[2px]', zone.bar)} />
              {property.id} · {zone.name} ({zone.colour})
            </span>
            <button
              ref={closeRef}
              type="button"
              onClick={onClose}
              aria-label="Close deed"
              className="grid h-8 w-8 shrink-0 cursor-pointer place-items-center rounded-full border border-card-foreground/15 text-card-foreground/75 transition hover:bg-card-foreground/8 hover:text-card-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <X aria-hidden="true" className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="px-5 pb-8 pt-5">
          <DeedArtwork
            property={property}
            eager
            className="mx-auto mb-6 max-w-[300px] shadow-[0_1px_0_oklch(0_0_0/0.3),0_18px_32px_-18px_oklch(0_0_0/0.7)]"
          />

          <div className="flex items-start justify-between gap-4">
            <div>
              <h2
                id="deed-title"
                className="text-balance text-[28px] font-semibold leading-tight tracking-tight"
              >
                {property.address}
              </h2>
              <p className="mt-1 text-sm text-card-foreground/60">
                {property.suburb} · {property.streetDrop}
              </p>
            </div>
            <span className="mt-1.5 inline-flex shrink-0 items-center gap-1.5 rounded-full border border-card-foreground/15 px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.12em] text-card-foreground/75">
              <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-card-foreground/60" />
              {property.status}
            </span>
          </div>

          <div className="mt-5 grid grid-cols-3 gap-2">
            {(
              [
                ['Bedrooms', property.beds, BedDouble],
                ['Bathrooms', property.baths, Bath],
                ['Car spaces', property.cars, Car],
              ] as const
            ).map(([label, value, Icon]) => (
              <div
                key={label}
                className="rounded-md border border-card-foreground/12 bg-card-foreground/[0.035] px-3 py-2.5"
              >
                <span className="block font-mono text-[8.5px] uppercase tracking-[0.14em] text-card-foreground/50">
                  {label}
                </span>
                <span className="mt-1.5 flex items-center gap-1.5">
                  <Icon
                    aria-hidden="true"
                    className="h-4 w-4 shrink-0 text-card-foreground/60"
                    strokeWidth={1.9}
                  />
                  <span className="font-mono text-xl font-medium leading-none tabular-nums">
                    {value ?? '—'}
                  </span>
                </span>
              </div>
            ))}
          </div>
          {(!measured || property.estimated) && (
            <p className="mt-2.5 text-xs leading-relaxed text-card-foreground/55">
              {!measured
                ? property.type === 'Land'
                  ? 'Vacant land — no dwelling recorded in the master sheet.'
                  : 'Bed, bath and car counts are not recorded for this deed.'
                : 'Bed, bath and car counts are marked estimated in the master sheet.'}
            </p>
          )}

          <ClaimPanel property={property} onSwitchPlayer={onSwitchPlayer} />

          <dl className="mt-6 divide-y divide-card-foreground/12 overflow-hidden rounded-lg border border-card-foreground/15">
            <LedgerRow label="Price" value={formatCoins(property.price)} strong />
            <LedgerRow label="Weekly rent" value={formatRent(property.weeklyRent)} />
            <LedgerRow
              label={`Rent with ${property.setMultiplier}× set bonus`}
              value={`${formatRent(bonusRent)} / wk`}
              highlighted
            />
            <LedgerRow label="Break-even at base rent" value={formatWeeks(paybackWeeks(property))} />
            <LedgerRow
              label={`Break-even with ${property.setMultiplier}× bonus`}
              value={formatWeeks(bonusPayback)}
            />
            <LedgerRow label="Real-world value" value={property.realValue} />
          </dl>

          <div className="mt-6">
            <h3 className="font-mono text-[9px] uppercase tracking-[0.16em] text-card-foreground/45">
              Title record
            </h3>
            <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-3.5">
              <Meta label="Rarity">
                <RarityMeter rarity={property.rarity} />
              </Meta>
              <Meta label="Colour set">
                {zone.name} ({zone.colour}) · {property.setSize} deeds
              </Meta>
              <Meta label="Set bonus">{property.setMultiplier}× weekly rent</Meta>
              <Meta label="Owner">{property.owner || 'Unclaimed'}</Meta>
              <Meta label="Purchase date">{property.purchaseDate || '—'}</Meta>
              <Meta label="Photo verified">{property.photoVerified ? 'Yes' : 'No'}</Meta>
              <Meta label="Video">{property.videoUrl ? 'Linked' : '—'}</Meta>
              <Meta label="Coordinates">
                {property.latitude != null && property.longitude != null
                  ? `${property.latitude}, ${property.longitude}`
                  : 'Not pinned'}
              </Meta>
            </dl>
          </div>

          <p className="mt-7 border-t border-card-foreground/12 pt-4 font-mono text-[9px] uppercase tracking-[0.14em] text-card-foreground/45">
            MCW Master Backend · {property.id} · {property.street}, {property.suburb}
          </p>
        </div>
      </div>
    </div>
  )
}

function LedgerRow({
  label,
  value,
  strong,
  highlighted,
}: {
  label: string
  value: string
  strong?: boolean
  highlighted?: boolean
}) {
  return (
    <div className="flex items-baseline justify-between gap-4 px-4 py-3">
      <dt className="text-[13px] leading-snug text-card-foreground/60">{label}</dt>
      <dd
        className={cn(
          'shrink-0 whitespace-nowrap font-mono tabular-nums text-card-foreground/90',
          strong ? 'text-[15px] font-semibold text-card-foreground' : 'text-[13.5px]',
          highlighted && '-my-0.5 rounded-[3px] bg-accent/40 px-1.5 py-0.5 font-medium text-card-foreground',
        )}
      >
        {value}
      </dd>
    </div>
  )
}

function Meta({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <dt className="font-mono text-[9px] uppercase tracking-[0.14em] text-card-foreground/45">
        {label}
      </dt>
      <dd className="mt-1 text-[13px] font-medium leading-snug text-card-foreground/90">
        {children}
      </dd>
    </div>
  )
}
