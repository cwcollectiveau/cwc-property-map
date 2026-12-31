export const DEFAULT_PLAYER_DASHBOARD_CSV_URL =
  'https://docs.google.com/spreadsheets/d/e/2PACX-1vTMvcWprTiBCcadJ0_WOBZNYcJ0N43PSIhi14omSeiW8xsJ2cUxmZwVDY83WbuBVaoyrFcrs_vjqRWR/pub?gid=1539549861&single=true&output=csv'

export function getPlayerDashboardCsvUrl() {
  const override = process.env.NEXT_PUBLIC_PLAYER_DASHBOARD_CSV_URL
  return override && override.trim() !== '' ? override.trim() : DEFAULT_PLAYER_DASHBOARD_CSV_URL
}

export interface DashboardPlayer {
  id: string
  handle: string
  name: string
  since: string
  badge: string
  liquid: number
  lifetimeEarned: number
  payoutDate: string
  payoutAmount: number
  ccBalance: number
  lifetimeCC: number
  mineralValue: number
  propertyValue: number
  weeklyBusinessIncome: number
  /** Liquid C$ + Total Mineral Asset Value + Property Asset Value. */
  totalAssets: number
}

type ColumnKey =
  | 'id'
  | 'handle'
  | 'name'
  | 'since'
  | 'badge'
  | 'liquid'
  | 'lifetimeEarned'
  | 'payoutDate'
  | 'payoutAmount'
  | 'ccBalance'
  | 'lifetimeCC'
  | 'mineralValue'
  | 'propertyValue'
  | 'weeklyBusinessIncome'

const COLUMN_HEADERS: Record<ColumnKey, string> = {
  id: 'Player ID',
  handle: 'YouTube Username',
  name: 'Player name',
  since: 'Player since',
  badge: 'Mint Prestige Badge',
  liquid: 'Liquid C$ Balance',
  lifetimeEarned: 'Lifetime C$ Earned',
  payoutDate: 'Weekly Payout Date',
  payoutAmount: 'Weekly Payout Amount',
  ccBalance: 'CC Balance',
  lifetimeCC: 'Lifetime CC Earned',
  mineralValue: 'Total Mineral Asset Value (C$)',
  propertyValue: 'Property Asset Value (C$)',
  weeklyBusinessIncome: 'Weekly Business Income',
}

const clean = (value: string) => value.replace(/\s+/g, ' ').trim()

const cleanHeader = (value: string) => clean(value.replace(/\u00a0/g, ' ')).toLowerCase()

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

function parseAmount(value: string) {
  const cleaned = value.replace(/[^0-9.-]/g, '')
  const parsed = Number.parseFloat(cleaned)
  return Number.isFinite(parsed) ? parsed : 0
}

/** Rows P040–P053 (and every blank slot after them) are reserved placeholders. */
function isPlaceholderId(id: string) {
  const match = id.match(/^P0*(\d+)$/i)
  if (!match) return false
  const number = Number(match[1])
  return number >= 40 && number <= 53
}

export function parsePlayerDashboardCsv(text: string): DashboardPlayer[] {
  const [header, ...rows] = parseCsv(text)
  if (!header) return []

  const indexes = new Map<string, number>()
  header.forEach((name, index) => indexes.set(cleanHeader(name), index))

  const colIndex = (key: ColumnKey) => indexes.get(cleanHeader(COLUMN_HEADERS[key])) ?? -1

  const players: DashboardPlayer[] = []
  for (const cells of rows) {
    const cell = (key: ColumnKey) => clean(cells[colIndex(key)] ?? '')
    const id = cell('id')
    const name = cell('name')
    const handle = cell('handle')

    if (id === '' || isPlaceholderId(id)) continue
    if (name === '' && handle === '') continue

    const liquid = parseAmount(cell('liquid'))
    const mineralValue = parseAmount(cell('mineralValue'))
    const propertyValue = parseAmount(cell('propertyValue'))

    players.push({
      id,
      handle,
      name: name || handle,
      since: cell('since'),
      badge: cell('badge'),
      liquid,
      lifetimeEarned: parseAmount(cell('lifetimeEarned')),
      payoutDate: cell('payoutDate'),
      payoutAmount: parseAmount(cell('payoutAmount')),
      ccBalance: parseAmount(cell('ccBalance')),
      lifetimeCC: parseAmount(cell('lifetimeCC')),
      mineralValue,
      propertyValue,
      weeklyBusinessIncome: parseAmount(cell('weeklyBusinessIncome')),
      totalAssets: liquid + mineralValue + propertyValue,
    })
  }
  return players
}

export type LeaderboardMetric = 'liquid' | 'assets' | 'cc'

export const LEADERBOARD_TABS: { id: LeaderboardMetric; label: string }[] = [
  { id: 'liquid', label: 'C$ Liquid' },
  { id: 'assets', label: 'C$ Total Assets' },
  { id: 'cc', label: 'Lifetime CC' },
]

export function metricValue(player: DashboardPlayer, metric: LeaderboardMetric) {
  if (metric === 'liquid') return player.liquid
  if (metric === 'assets') return player.totalAssets
  return player.lifetimeCC
}

export function sortPlayers(players: DashboardPlayer[], metric: LeaderboardMetric) {
  return [...players].sort(
    (a, b) =>
      metricValue(b, metric) - metricValue(a, metric) ||
      b.totalAssets - a.totalAssets ||
      a.id.localeCompare(b.id),
  )
}

export function searchPlayers(players: DashboardPlayer[], query: string) {
  const needle = query.trim().toLowerCase()
  if (needle === '') return players
  return players.filter((player) =>
    [player.id, player.name, player.handle].some((field) => field.toLowerCase().includes(needle)),
  )
}

/** Display handle with a single leading @ unless the sheet already stores one. */
export function playerHandle(player: Pick<DashboardPlayer, 'handle'>) {
  const raw = player.handle.trim()
  if (raw === '') return '—'
  return raw.startsWith('@') ? raw : `@${raw}`
}

export function mintBadgeLabel(badge: string) {
  const raw = badge.trim()
  if (raw === '') return null
  return /^\d+$/.test(raw) ? `Mint #${raw}` : raw
}

const amountFormatter = new Intl.NumberFormat('en-AU', { maximumFractionDigits: 2 })

export const formatCSharp = (amount: number) => `C$${amountFormatter.format(amount)}`
export const formatCC = (amount: number) => `${amountFormatter.format(amount)} CC`
export const formatPlainNumber = (amount: number) => amountFormatter.format(amount)
