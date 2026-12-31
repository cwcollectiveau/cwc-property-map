import fs from 'node:fs'
import path from 'node:path'
import {
  RARITY_ORDER,
  ZONES,
  buildSets,
  formatCoins,
  formatRent,
  formatWeeks,
  paybackWeeks,
  type ColourSet,
  type Property,
  type PropertyType,
  type Rarity,
  type ZoneId,
} from './property-meta'

export * from './property-meta'

/** Minimal RFC 4180 parser: quoted fields, embedded commas and newlines, "" escapes. */
function parseCsv(text: string): string[][] {
  const rows: string[][] = []
  let row: string[] = []
  let field = ''
  let inQuotes = false

  for (let i = 0; i < text.length; i++) {
    const char = text[i]
    if (inQuotes) {
      if (char === '"') {
        if (text[i + 1] === '"') {
          field += '"'
          i++
        } else {
          inQuotes = false
        }
      } else {
        field += char
      }
    } else if (char === '"') {
      inQuotes = true
    } else if (char === ',') {
      row.push(field)
      field = ''
    } else if (char === '\n') {
      row.push(field)
      rows.push(row)
      row = []
      field = ''
    } else if (char !== '\r') {
      field += char
    }
  }
  if (field !== '' || row.length > 0) {
    row.push(field)
    rows.push(row)
  }
  return rows.filter((cells) => cells.some((cell) => cell.trim() !== ''))
}

const numberOrNull = (value: string) => {
  const parsed = Number(value)
  return value.trim() !== '' && Number.isFinite(parsed) ? parsed : null
}

function splitAddress(address: string, street: string) {
  const head = address.replace(street, '').trim()
  if (head.includes('/')) {
    const [lot, ...rest] = head.split('/')
    const houseNumber = rest.join('/')
    const digits = houseNumber.match(/\d+/)
    return { lot, houseNumber, streetNumber: digits ? Number(digits[0]) : 0 }
  }
  const digits = head.match(/\d+/)
  return { lot: null, houseNumber: head, streetNumber: digits ? Number(digits[0]) : 0 }
}

function readRows() {
  const file = path.join(process.cwd(), 'data', 'properties.csv')
  const [header, ...rows] = parseCsv(fs.readFileSync(file, 'utf8'))
  const columns = new Map(header.map((name, index) => [name.trim(), index]))
  return rows.map((cells) => (name: string) => (cells[columns.get(name) ?? -1] ?? '').trim())
}

let cached: Property[] | null = null

export function getProperties(): Property[] {
  if (cached) return cached

  const records = readRows().map((cell) => {
    const type = cell('Property Type') as PropertyType
    const details = cell('Details')
    const measured = details.match(/(\d+)\s+bed,\s*(\d+)\s+bath,\s*(\d+)\s+car/)
    const rarity = (cell('Rarity Tier') || 'Common') as Rarity
    const zoneGroup = cell('Set / Zone Group')
    const zoneMatch = zoneGroup.match(/^(.*?)\s*-\s*(.+?)\s*\((\w+)\)$/)
    const zoneId = zoneMatch ? (zoneMatch[3].toLowerCase() as ZoneId) : ('teal' as ZoneId)
    const zone = ZONES[zoneId] ?? ZONES.teal
    const address = cell('Address')
    const street = cell('Street')
    const { lot, houseNumber, streetNumber } = splitAddress(address, street)
    const multiplier = Number.parseInt(cell('Set Bonus Multiplier'), 10)

    return {
      id: cell('Property ID'),
      streetDrop: cell('Street Drop'),
      suburb: cell('Suburb'),
      street,
      address,
      type: (['Unit', 'House', 'Townhouse', 'Land'].includes(type) ? type : 'House') as PropertyType,
      details,
      beds: measured ? Number(measured[1]) : null,
      baths: measured ? Number(measured[2]) : null,
      cars: measured ? Number(measured[3]) : null,
      estimated: details.includes('(estimated)'),
      price: Number(cell('Price (C$)')) || 0,
      realValue: cell('Real Value (C$)'),
      status: cell('Status') || 'Available',
      owner: cell('Owner (Player ID)'),
      purchaseDate: cell('Purchase Date'),
      rarity: RARITY_ORDER.includes(rarity) ? rarity : 'Common',
      photoVerified: cell('Photo Verified').toLowerCase() === 'yes',
      weeklyRent: Number(cell('Weekly Rent (C$)')) || 0,
      zoneGroup,
      zoneId,
      zoneName: zoneMatch ? zoneMatch[2] : zone.name,
      zoneColour: zone.colour,
      setMultiplier: Number.isFinite(multiplier) && multiplier > 0 ? multiplier : 1,
      setSize: 0,
      latitude: numberOrNull(cell('Latitude')),
      longitude: numberOrNull(cell('Longitude')),
      videoUrl: cell('Video URL'),
      defaultPhotoUrl: cell('Default Photo URL'),
      customPhotoUrl: cell('Custom Photo URL'),
      streetNumber,
      houseNumber,
      lot,
    } satisfies Property
  })

  const sizes = new Map<string, number>()
  for (const record of records) {
    sizes.set(record.zoneGroup, (sizes.get(record.zoneGroup) ?? 0) + 1)
  }
  for (const record of records) {
    record.setSize = sizes.get(record.zoneGroup) ?? 0
  }

  cached = records.sort((a, b) => a.streetNumber - b.streetNumber || a.id.localeCompare(b.id))
  return cached
}

export interface RegisterSummary {
  count: number
  buyIn: number
  weeklyRent: number
  bonusRent: number
  payback: number
  bonusPayback: number
  averagePrice: number
  sets: ColourSet[]
}

export function getRegisterSummary(properties: Property[]): RegisterSummary {
  const sets = buildSets(properties)
  const count = properties.length
  const buyIn = properties.reduce((sum, property) => sum + property.price, 0)
  const weeklyRent = Math.round(properties.reduce((sum, property) => sum + property.weeklyRent, 0) * 100) / 100
  const bonusRent = Math.round(sets.reduce((sum, set) => sum + set.bonusRent, 0) * 100) / 100

  return {
    count,
    buyIn,
    weeklyRent,
    bonusRent,
    payback: buyIn / weeklyRent,
    bonusPayback: buyIn / bonusRent,
    averagePrice: buyIn / count,
    sets,
  }
}

export { buildSets, formatCoins, formatRent, formatWeeks, paybackWeeks }
