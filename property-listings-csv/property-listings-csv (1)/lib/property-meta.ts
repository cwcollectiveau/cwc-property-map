export type Rarity = 'Common' | 'Uncommon' | 'Rare' | 'Epic'
export type ZoneId = 'teal' | 'orange' | 'gold'
export type PropertyType = 'Unit' | 'House' | 'Townhouse' | 'Land'

export interface Property {
  id: string
  streetDrop: string
  suburb: string
  street: string
  address: string
  type: PropertyType
  details: string
  beds: number | null
  baths: number | null
  cars: number | null
  estimated: boolean
  price: number
  realValue: string
  status: string
  owner: string
  purchaseDate: string
  rarity: Rarity
  photoVerified: boolean
  weeklyRent: number
  zoneGroup: string
  zoneId: ZoneId
  zoneName: string
  zoneColour: string
  setMultiplier: number
  setSize: number
  latitude: number | null
  longitude: number | null
  videoUrl: string
  defaultPhotoUrl: string
  customPhotoUrl: string
  streetNumber: number
  houseNumber: string
  lot: string | null
}

const CARD_TEMPLATES: Record<PropertyType, Record<ZoneId, string>> = {
  Unit: {
    teal: '/cards/unit_teal.jpeg',
    orange: '/cards/unit_orange.jpeg',
    gold: '/cards/unit_gold.jpeg',
  },
  House: {
    teal: '/cards/house_teal.png',
    orange: '/cards/house_orange.png',
    gold: '/cards/house_gold.png',
  },
  Townhouse: {
    teal: '/cards/townhouse_teal.png',
    orange: '/cards/townhouse_orange.png',
    gold: '/cards/townhouse_gold.png',
  },
  Land: {
    teal: '/cards/house_teal.png',
    orange: '/cards/house_orange.png',
    gold: '/cards/house_gold.png',
  },
}

export function cardImageFor(
  property: Pick<Property, 'type' | 'zoneId' | 'customPhotoUrl'>,
): string {
  if (property.customPhotoUrl) return property.customPhotoUrl
  return CARD_TEMPLATES[property.type]?.[property.zoneId] ?? CARD_TEMPLATES.House.gold
}

export const usesCustomPhoto = (property: Pick<Property, 'customPhotoUrl'>) =>
  property.customPhotoUrl !== ''

export interface ZoneMeta {
  colour: string
  name: string
  bar: string
  dot: string
}

export const ZONES: Record<ZoneId, ZoneMeta> = {
  teal: { colour: 'Teal', name: 'Unit Block', bar: 'bg-zone-teal', dot: 'bg-zone-teal' },
  orange: { colour: 'Orange', name: 'Mid Row', bar: 'bg-zone-orange', dot: 'bg-zone-orange' },
  gold: { colour: 'Gold', name: 'East Ridge', bar: 'bg-zone-gold', dot: 'bg-zone-gold' },
}

export const ZONE_ORDER: ZoneId[] = ['teal', 'orange', 'gold']

export const RARITY_ORDER: Rarity[] = ['Common', 'Uncommon', 'Rare', 'Epic']

export const RARITY_PIPS: Record<Rarity, number> = {
  Common: 1,
  Uncommon: 2,
  Rare: 3,
  Epic: 4,
}

export interface ColourSet {
  id: ZoneId
  name: string
  colour: string
  zoneGroup: string
  multiplier: number
  count: number
  buyIn: number
  weeklyRent: number
  bonusRent: number
  rarityCounts: Record<Rarity, number>
}

const round2 = (value: number) => Math.round(value * 100) / 100

export function buildSets(properties: Property[]): ColourSet[] {
  return ZONE_ORDER.map((id) => {
    const members = properties.filter((property) => property.zoneId === id)
    const weeklyRent = round2(members.reduce((sum, property) => sum + property.weeklyRent, 0))
    const multiplier = members[0]?.setMultiplier ?? 1
    const rarityCounts = RARITY_ORDER.reduce(
      (counts, rarity) => {
        counts[rarity] = members.filter((property) => property.rarity === rarity).length
        return counts
      },
      { Common: 0, Uncommon: 0, Rare: 0, Epic: 0 } as Record<Rarity, number>,
    )
    return {
      id,
      name: ZONES[id].name,
      colour: ZONES[id].colour,
      zoneGroup: members[0]?.zoneGroup ?? '',
      multiplier,
      count: members.length,
      buyIn: members.reduce((sum, property) => sum + property.price, 0),
      weeklyRent,
      bonusRent: round2(weeklyRent * multiplier),
      rarityCounts,
    }
  })
}

export type SortKey = 'street' | 'price-desc' | 'price-asc' | 'rent-desc' | 'payback-asc'

export const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: 'street', label: 'Street order' },
  { value: 'price-desc', label: 'Price: high to low' },
  { value: 'price-asc', label: 'Price: low to high' },
  { value: 'rent-desc', label: 'Weekly rent: high to low' },
  { value: 'payback-asc', label: 'Break-even: fastest' },
]

export function sortProperties(properties: Property[], key: SortKey): Property[] {
  const sorted = [...properties]
  switch (key) {
    case 'price-desc':
      return sorted.sort((a, b) => b.price - a.price || a.streetNumber - b.streetNumber)
    case 'price-asc':
      return sorted.sort((a, b) => a.price - b.price || a.streetNumber - b.streetNumber)
    case 'rent-desc':
      return sorted.sort((a, b) => b.weeklyRent - a.weeklyRent || a.streetNumber - b.streetNumber)
    case 'payback-asc':
      return sorted.sort((a, b) => a.price / a.weeklyRent - b.price / b.weeklyRent)
    default:
      return sorted.sort((a, b) => a.streetNumber - b.streetNumber || a.id.localeCompare(b.id))
  }
}

const wholeCoins = new Intl.NumberFormat('en-AU', { maximumFractionDigits: 0 })
const centCoins = new Intl.NumberFormat('en-AU', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

export const formatCoins = (amount: number) => `C$${wholeCoins.format(amount)}`
export const formatRent = (amount: number) => `C$${centCoins.format(amount)}`
export const formatChillCoins = (amount: number) => `${wholeCoins.format(Math.round(amount))} CC`

export const paybackWeeks = (property: Pick<Property, 'price' | 'weeklyRent'>) =>
  property.price / property.weeklyRent

export function formatWeeks(weeks: number) {
  const rounded = Math.round(weeks * 10) / 10
  return `${Number.isInteger(rounded) ? rounded.toFixed(0) : rounded.toFixed(1)} wks`
}

export function propertyFacts(property: Property) {
  const parts: string[] = []
  if (property.beds != null) parts.push(`${property.beds} bd`)
  if (property.baths != null) parts.push(`${property.baths} ba`)
  if (property.cars != null) parts.push(`${property.cars} car`)
  return parts.length > 0 ? parts.join(' · ') : null
}
