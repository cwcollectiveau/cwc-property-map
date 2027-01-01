import type { Metadata } from 'next'
import { PropertyApp } from '@/components/property-app'
import { getProperties, getRegisterSummary } from '@/lib/properties'

export const metadata: Metadata = {
  title: 'Leaderboard — Chill Walk Collective',
  description:
    'Live Chill Walk collector leaderboard ranked by C$ liquid, C$ total assets and lifetime CC.',
}

export default function LeaderboardPage() {
  const properties = getProperties()
  const summary = getRegisterSummary(properties)

  return <PropertyApp properties={properties} summary={summary} initialView="leaderboard" />
}
