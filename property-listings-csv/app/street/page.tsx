import type { Metadata } from 'next'
import { PropertyApp } from '@/components/property-app'
import { getProperties, getRegisterSummary } from '@/lib/properties'

export const metadata: Metadata = {
  title: 'Robert St Drop — Chill Walk Collective',
  description:
    'Browse all 39 Robert St deeds — price, weekly rent, real-world value, rarity and colour sets. Sign in to buy or claim a property.',
}

export default function StreetPage() {
  const properties = getProperties()
  const summary = getRegisterSummary(properties)

  return <PropertyApp properties={properties} summary={summary} initialView="street" />
}
