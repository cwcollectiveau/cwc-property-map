import type { Metadata } from 'next'
import { PropertyApp } from '@/components/property-app'
import { getProperties, getRegisterSummary } from '@/lib/properties'

export const metadata: Metadata = {
  title: 'My Portfolio — Chill Walk Collective',
  description: 'Your safe, owned Robert St deeds and daily C$1 login bonus.',
}

export default function PortfolioPage() {
  const properties = getProperties()
  const summary = getRegisterSummary(properties)

  return <PropertyApp properties={properties} summary={summary} initialView="portfolio" />
}
