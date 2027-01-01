import { DEMO_BUYER } from './demo-buyer'
import type { Property } from './property-meta'

export interface TaxBracket {
  tier: number
  rate: number
  range: string
}

const TAX_BRACKETS: (TaxBracket & { floor: number })[] = [
  { tier: 0, rate: 0, range: 'C$0–499', floor: 0 },
  { tier: 1, rate: 5, range: 'C$500–999', floor: 500 },
  { tier: 2, rate: 10, range: 'C$1,000–1,999', floor: 1000 },
  { tier: 3, rate: 15, range: 'C$2,000–3,499', floor: 2000 },
  { tier: 4, rate: 20, range: 'C$3,500+', floor: 3500 },
]

/** C$ total assets set both the ladder rung and the rent tax bracket. */
export function taxBracketFor(totalAssets: number): TaxBracket {
  const match = [...TAX_BRACKETS].reverse().find((bracket) => totalAssets >= bracket.floor)
  const { tier, rate, range } = match ?? TAX_BRACKETS[0]
  return { tier, rate, range }
}

export type LeaderboardMetric = 'liquid' | 'assets' | 'cc'

export const LEADERBOARD_TABS: { id: LeaderboardMetric; label: string }[] = [
  { id: 'liquid', label: 'C$ Liquid' },
  { id: 'assets', label: 'C$ Total Assets' },
  { id: 'cc', label: 'Lifetime CC' },
]

interface SeedPlayer {
  id: string
  name: string
  handle: string
  liquid: number
  deedsValue: number
  lifetimeCC: number
  deeds: number
}

const SEED_PLAYERS: SeedPlayer[] = [
  { id: 'MCW-0007', name: 'Priya Sharma', handle: 'baize_baron', liquid: 1840, deedsValue: 2455, lifetimeCC: 18420, deeds: 14 },
  { id: 'MCW-0019', name: 'Tom Ellery', handle: 'saltwater', liquid: 1260, deedsValue: 1900, lifetimeCC: 12650, deeds: 11 },
  { id: 'MCW-0026', name: 'Mei Tan', handle: 'labrador_lux', liquid: 910, deedsValue: 420, lifetimeCC: 4110, deeds: 4 },
  { id: 'MCW-0031', name: 'Jonah Pike', handle: 'dropone', liquid: 1020, deedsValue: 0, lifetimeCC: 1740, deeds: 0 },
  { id: 'MCW-0038', name: 'Sam Okafor', handle: 'pineapple_king', liquid: 720, deedsValue: 160, lifetimeCC: 3320, deeds: 2 },
  { id: 'MCW-0045', name: 'Ruby Lang', handle: 'tidepool', liquid: 430, deedsValue: 335, lifetimeCC: 1120, deeds: 3 },
  { id: 'MCW-0052', name: 'Eli Ward', handle: 'new_deed', liquid: 250, deedsValue: 0, lifetimeCC: 320, deeds: 0 },
]

export interface LeaderboardPlayer {
  id: string
  name: string
  handle: string
  liquid: number
  deedsValue: number
  assets: number
  lifetimeCC: number
  deeds: number
  ladder: number
  bracket: TaxBracket
  isDemo: boolean
}

export function buildLeaderboard(properties: Property[]): LeaderboardPlayer[] {
  const owned = properties.filter((property) => property.owner === DEMO_BUYER.id)
  const demoSeed: SeedPlayer = {
    id: DEMO_BUYER.id,
    name: DEMO_BUYER.name,
    handle: DEMO_BUYER.handle,
    liquid: DEMO_BUYER.liquid,
    deedsValue: owned.reduce((sum, property) => sum + property.price, 0),
    lifetimeCC: DEMO_BUYER.lifetimeCC,
    deeds: owned.length,
  }

  const players = [...SEED_PLAYERS, demoSeed].map((seed) => ({
    ...seed,
    assets: seed.liquid + seed.deedsValue,
  }))

  const ladderOrder = [...players].sort(
    (a, b) => b.assets - a.assets || b.lifetimeCC - a.lifetimeCC || a.name.localeCompare(b.name),
  )
  const ladderRung = new Map(ladderOrder.map((player, index) => [player.id, index + 1]))

  return players.map((player) => ({
    ...player,
    ladder: ladderRung.get(player.id) ?? players.length,
    bracket: taxBracketFor(player.assets),
    isDemo: player.id === DEMO_BUYER.id,
  }))
}

export function sortLeaderboard(players: LeaderboardPlayer[], metric: LeaderboardMetric) {
  const value = (player: LeaderboardPlayer) => {
    if (metric === 'liquid') return player.liquid
    if (metric === 'assets') return player.assets
    return player.lifetimeCC
  }
  return [...players].sort((a, b) => value(b) - value(a) || a.ladder - b.ladder)
}

export function metricValue(
  player: LeaderboardPlayer,
  metric: LeaderboardMetric,
  formatCoins: (amount: number) => string,
  formatChillCoins: (amount: number) => string,
) {
  if (metric === 'liquid') return formatCoins(player.liquid)
  if (metric === 'assets') return formatCoins(player.assets)
  return formatChillCoins(player.lifetimeCC)
}
